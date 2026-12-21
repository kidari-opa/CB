import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

let revision = process.env.WORKERS_CI_COMMIT_SHA
if (!revision) {
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch { /* A source archive may not include Git metadata. */ }
}
if (/^[a-f0-9]{40}$/.test(revision)) {
  writeFileSync('dist/release.json', JSON.stringify({ revision }))
}
