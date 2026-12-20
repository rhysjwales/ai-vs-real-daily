import type { Format } from '../types'

export const FORMATS: Format[] = ['email', 'invoice', 'oauth', 'linkedin', 'review', 'news']

export const SECURITY_FORMATS: ReadonlySet<Format> = new Set(['email', 'invoice', 'oauth'])

export const FORMAT_LABELS: Record<Format, string> = {
  email: 'Email',
  invoice: 'Invoice',
  oauth: 'OAuth prompt',
  linkedin: 'LinkedIn post',
  review: 'Product review',
  news: 'News headline',
}

export function isSecurityFormat(format: Format): boolean {
  return SECURITY_FORMATS.has(format)
}

export function fakeLabel(format: Format): 'Scam' | 'AI' {
  return isSecurityFormat(format) ? 'Scam' : 'AI'
}

export function verdictLabel(format: Format, verdict: 'real' | 'fake'): string {
  if (verdict === 'real') return 'Real'
  return fakeLabel(format)
}
