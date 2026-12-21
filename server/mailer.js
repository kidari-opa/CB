import nodemailer from 'nodemailer'
import { composeMessage } from './inquiry.js'

export { mailConfig, validate } from './inquiry.js'

export async function sendInquiry(fields, config, createTransport = nodemailer.createTransport) {
  const transport = createTransport(config.options)
  const info = await transport.sendMail(composeMessage(fields, config))
  if (info.accepted?.length !== (config.cc ? 2 : 1)) throw new Error('Delivery refused')
}
