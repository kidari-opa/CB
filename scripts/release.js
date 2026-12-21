import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'

const output = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim()
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' })
const git = (...args) => output('git', args)
const site = 'https://cb-instructors.cb-leisure.workers.dev'
const revision = git('rev-parse', 'HEAD')
const remote = () => git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0]
const mode = process.argv[2] || '--direct'
assert.ok(['--direct', '--builds', '--verify'].includes(mode))

function checkCheckout() {
  assert.match(git('remote', 'get-url', '--push', 'origin'), /^(?:https:\/\/github\.com\/|git@github\.com:)kidari-opa\/CB(?:\.git)?$/i)
  assert.equal(git('branch', '--show-current'), 'main', 'Run from the reviewed main branch')
  assert.equal(git('rev-parse', 'HEAD'), revision)
  assert.ok(!git('status', '--porcelain'), 'Commit the intended changes before releasing')
  assert.equal(JSON.parse(readFileSync('wrangler.jsonc', 'utf8')).name, 'cb-instructors')
}

if (mode !== '--verify') {
  checkCheckout()
  run('npm', 'test')
  run('npm', 'run', 'build')
  run('wrangler', 'deploy', '--dry-run')
  checkCheckout()
  run('git', 'push', 'origin', 'HEAD:refs/heads/main')
  assert.equal(remote(), revision, 'Remote main changed during release')
  if (mode === '--direct') {
    run('wrangler', 'deploy', '--keep-vars')
  }
}

const get = path => output('curl', ['-fsS', '--max-time', '12', site + path])
for (let attempt = 0; ; attempt++) {
  try {
    assert.equal(JSON.parse(get('/release.json?v=' + revision)).revision, revision)
    assert.match(get('/'), /<div id="root">/)
    assert.equal(JSON.parse(get('/api/inquiry')).ready, true, 'Check mail secrets')
    break
  } catch (error) {
    if (attempt >= (mode === '--builds' ? 48 : 10)) throw error
    await wait(5000)
  }
}
assert.equal(remote(), revision, 'Remote main changed during verification')
console.log('Verified main, live revision and mail configuration', revision, site)
