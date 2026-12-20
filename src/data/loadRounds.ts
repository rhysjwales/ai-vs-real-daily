import type { Round } from '../types'
import email from './email.json'
import invoice from './invoice.json'
import oauth from './oauth.json'
import linkedin from './linkedin.json'
import review from './review.json'
import news from './news.json'

export const rounds: Round[] = [
  ...(email as Round[]),
  ...(invoice as Round[]),
  ...(oauth as Round[]),
  ...(linkedin as Round[]),
  ...(review as Round[]),
  ...(news as Round[]),
]
