import { randomBytes, pbkdf2Sync } from 'node:crypto'
import { stdin } from 'node:process'

const iterations = 600_000
const salt = randomBytes(16)
const chunks = []
for await (const chunk of stdin) chunks.push(chunk)
const password = Buffer.concat(chunks).toString('utf8').trimEnd()
if (!password || password.length < 12) {
  console.error('비밀번호는 12자 이상이어야 합니다.')
  process.exit(1)
}
const hash = pbkdf2Sync(password, salt, iterations, 32, 'sha256')
console.log(`pbkdf2_sha256$${iterations}$${salt.toString('base64url')}$${hash.toString('base64url')}`)
