export type Format = 'email' | 'invoice' | 'oauth' | 'linkedin' | 'review' | 'news'

export type Verdict = 'real' | 'fake'

export type Guess = 'real' | 'fake'

export type Theme = 'light' | 'dark'

export interface EmailArtifact {
  fromName: string
  fromAddress: string
  to: string
  subject: string
  timestamp: string
  body: string
}

export interface InvoiceLine {
  description: string
  qty: number
  unitPrice: string
  amount: string
}

export interface InvoiceArtifact {
  vendor: string
  vendorMeta: string
  invoiceNumber: string
  issueDate: string
  dueDate: string
  billTo: string
  lines: InvoiceLine[]
  subtotal: string
  vat: string
  total: string
  paymentNote: string
  bankName?: string
  sortCode?: string
  accountNumber?: string
}

export interface OauthArtifact {
  appName: string
  publisher: string
  verified: boolean
  account: string
  purpose: string
  scopes: string[]
}

export interface LinkedinArtifact {
  author: string
  role: string
  connection: string
  timeAgo: string
  body: string
  reactions: number
  comments: number
}

export interface ReviewArtifact {
  product: string
  stars: number
  verified: boolean
  title: string
  author: string
  date: string
  body: string
}

export interface NewsArtifact {
  masthead: string
  category: string
  headline: string
  deck: string
  byline: string
  timestamp: string
}

export type ArtifactBasis = 'verbatim' | 'paraphrased' | 'reconstructed'

export interface RealWorldCase {
  context: string
  sourceName: string
  sourceUrl: string
  artifactBasis: ArtifactBasis
}

export interface Round {
  id: string
  format: Format
  verdict: Verdict
  tell: string
  realWorld?: RealWorldCase
  email?: EmailArtifact
  invoice?: InvoiceArtifact
  oauth?: OauthArtifact
  linkedin?: LinkedinArtifact
  review?: ReviewArtifact
  news?: NewsArtifact
}

export interface RoundResult {
  roundId: string
  guess: Guess
  correct: boolean
}

export interface DailyProgress {
  date: string
  puzzleNumber: number
  results: RoundResult[]
  completed: boolean
}

export interface PlayerStats {
  played: number
  distribution: [number, number, number, number, number, number]
  currentStreak: number
  bestStreak: number
  lastCompletedDate: string | null
}

export interface ArchiveRecord {
  puzzleNumber: number
  date: string
  score: number
  results: RoundResult[]
}

export interface PersistedState {
  version: 1
  theme: Theme
  daily: DailyProgress | null
  stats: PlayerStats
  archive: Record<string, ArchiveRecord>
}
