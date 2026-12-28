import { createHmac, randomUUID } from 'node:crypto'

export async function sendSms(message, config) {
  const date = new Date().toISOString()
  const salt = randomUUID()
  const signature = createHmac('sha256', config.apiSecret).update(date + salt).digest('hex')
  const response = await fetch('https://api.solapi.com/messages/v4/send-many/detail', {
    method: 'POST',
    headers: {
      Authorization: `HMAC-SHA256 apiKey=${config.apiKey}, date=${date}, salt=${salt}, signature=${signature}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages: [{ to: message.to, from: config.sender, text: message.text }] }),
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw new Error('SMS delivery refused')
}
