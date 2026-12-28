import nodemailer from 'nodemailer'
import { composeMessage } from './inquiry.js'
import { sendSms as deliverSms } from './sms.js'

export { mailConfig, validate } from './inquiry.js'

export async function sendInquiry(fields, config, createTransport = nodemailer.createTransport) {
  const transport = createTransport(config.options)
  const message = composeMessage(fields, config)
  const info = await transport.sendMail(message)
  const recipients = [message.to, ...(message.cc ? message.cc.split(',') : [])]
  if (info.accepted?.length !== recipients.length) throw new Error('Delivery refused')
  if (config.sms && message.recipientPhone) {
    await deliverSms({ to: message.recipientPhone, text: message.smsText }, config.sms).catch(() => {})
  }
}
