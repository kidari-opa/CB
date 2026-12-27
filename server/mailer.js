import nodemailer from 'nodemailer'
import { composeMessage } from './inquiry.js'

export { mailConfig, validate } from './inquiry.js'

export async function sendInquiry(fields, config, createTransport = nodemailer.createTransport) {
  const transport = createTransport(config.options)
  const message = composeMessage(fields, config)
  const info = await transport.sendMail(message)
  const recipients = [message.to, ...(message.cc ? message.cc.split(',') : [])]
  if (info.accepted?.length !== recipients.length) throw new Error('Delivery refused')
}
