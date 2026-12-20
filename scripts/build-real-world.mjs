import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sourcePath = process.argv[2] ?? '/cursor/stores/bot/ai-vs-real-examples.json'
const outPath = resolve('src/data/real-world.json')

const source = JSON.parse(readFileSync(sourcePath, 'utf8'))

function undefang(value) {
  return String(value)
    .replaceAll('[.]', '.')
    .replaceAll('@[hidden]', '@relay.example')
}

function moneyParts(amount) {
  return { unitPrice: amount, amount }
}

const polish = {
  'email-007': {
    fromAddress: 'noreply@tvlicense.co.uk',
    bodyExtra: 'This message was relayed through uk-mail-tvlicense-supports-4316734@relay.example.',
  },
  'email-009': {
    body: 'Dear Director,\n\nYou must verify your identity within 24 hours using the one-time reference number below, or your company record may be affected.\n\nReference: CH-884291\n\nVerify identity now',
  },
  'email-016': {
    body: 'Dear Mr Hale,\n\nYour TV Licence for the address ending 4QT is due for renewal. You can view your licence and payment plan by signing in to your account.',
  },
  'email-017': {
    body: 'Dear Alex,\n\nThank you for your purchase.\nOrder ID: ML4K2Q9\nBilled to: 14 Harbour Street\nItem: Cloud storage, 50 GB\nTotal: £4.99',
  },
  'invoice-001': {
    vendor: 'Northline Supplies Ltd',
    invoiceNumber: 'INV-20418',
    billTo: 'Harbour Lane Ltd',
    total: '£3,240.00',
    paymentNote:
      'Please note our bank details have changed. Our usual account is being audited, please use the new account below. Account name differs from the supplier.',
    bankName: 'Westbridge Clearing',
    sortCode: '04-18-62',
    accountNumber: '71482910',
    lines: [{ description: 'Monthly supply contract', qty: 1, unitPrice: '£3,240.00', amount: '£3,240.00' }],
  },
  'invoice-002': {
    vendor: 'Fieldnote Conveyancing',
    invoiceNumber: 'COMPLETION-SETTLEMENT',
    billTo: 'The buyer',
    total: '£812,400.00',
    dueDate: 'Before completion',
    paymentNote:
      'Please transfer the completion funds using the details below before completion.',
    bankName: 'Westbridge Clearing',
    sortCode: '04-22-19',
    accountNumber: '88021467',
    lines: [
      {
        description: 'Balance to complete property purchase',
        qty: 1,
        unitPrice: '£812,400.00',
        amount: '£812,400.00',
      },
    ],
  },
  'invoice-003': {
    vendor: 'Barracuda Networks',
    vendorMeta: 'Billing · system@sent-via.netsuite.com',
    invoiceNumber: 'BN-88341',
    billTo: 'Harbour Lane Ltd',
    total: '£1,186.00',
    paymentNote:
      'Your subscription invoice is ready. Select PLEASE REVIEW to open the document and settle the outstanding balance.',
    lines: [{ description: 'Subscription invoice', qty: 1, unitPrice: '£1,186.00', amount: '£1,186.00' }],
  },
  'invoice-004': {
    vendor: 'Geek Squad',
    vendorMeta: 'Payment notice via PayPal',
    invoiceNumber: 'GS-449201',
    billTo: 'The account holder',
    total: '$349.00',
    paymentNote:
      'If you did not authorise this charge, call 0800 441 2290 within 12 hours to cancel.',
    lines: [{ description: 'Subscription renewal', qty: 1, unitPrice: '$349.00', amount: '$349.00' }],
  },
  'invoice-005': {
    vendor: 'Docusign',
    vendorMeta: 'Account Activation',
    invoiceNumber: 'DS-ACT-2044',
    billTo: 'The account holder',
    total: '$286.40',
    paymentNote:
      'Subject: Account Activation. An unexpected purchase via PayPal is listed below. If you did not make this purchase, call support to dispute the charge.',
    lines: [{ description: 'Unexpected purchase via PayPal', qty: 1, unitPrice: '$286.40', amount: '$286.40' }],
  },
  'invoice-006': {
    vendor: 'Register Filing Services Ltd',
    vendorMeta: 'Company filing services',
    invoiceNumber: 'RFS-1182',
    billTo: 'Harbour Lane Ltd, registered office',
    total: '£185.00',
    paymentNote:
      'Please pay Register Filing Services Ltd to set up or claim your Companies House online account. Payment is due on receipt.',
    lines: [
      {
        description: 'Set up / claim your Companies House online account',
        qty: 1,
        unitPrice: '£185.00',
        amount: '£185.00',
      },
    ],
  },
  'invoice-007': {
    vendor: 'IDM UK',
    invoiceNumber: 'IDM-22918',
    billTo: 'Harbour Lane Ltd',
    total: '£184.00',
    dueDate: 'Before the printed deadline',
    paymentNote:
      'Domain renewal notification service for harbourlane.co.uk. Payment is due before the printed deadline. If payment is not received, the notification service will be deactivated.',
    lines: [
      {
        description: 'Domain renewal notification service for harbourlane.co.uk',
        qty: 1,
        unitPrice: '£184.00',
        amount: '£184.00',
      },
    ],
  },
  'invoice-008': {
    vendor: 'IDM UK',
    vendorMeta: 'idmuk.net',
    invoiceNumber: 'IDM-86014',
    billTo: 'Harbour Lane Ltd',
    total: '£86.00',
    dueDate: 'Within 5 days',
    paymentNote:
      'Domain renewal notifications for harbourlane.co.uk. You have five days to reply and cancel, otherwise this will be treated as accepting the service. Payment is to IDM UK.',
    lines: [
      {
        description: 'Domain renewal notifications for harbourlane.co.uk',
        qty: 1,
        unitPrice: '£86.00',
        amount: '£86.00',
      },
    ],
  },
  'invoice-009': {
    vendor: 'ICANN',
    vendorMeta: 'Domain registration renewal',
    invoiceNumber: 'ICANN-REN-19',
    billTo: 'Harbour Lane Ltd',
    total: '£29.99',
    paymentNote:
      'Your domain registration is due for renewal. Pay using the renewal link in this notice to keep the domain active.',
    lines: [{ description: 'Domain registration renewal', qty: 1, unitPrice: '£29.99', amount: '£29.99' }],
  },
  'invoice-010': {
    vendor: 'Northline Supplies Ltd',
    invoiceNumber: 'INV-20417',
    billTo: 'Harbour Lane Ltd',
    total: '£3,240.00',
    dueDate: '30 days',
    paymentNote:
      'Payment due in 30 days. Bank details are the same as on previous invoices and as agreed at the start.',
    bankName: 'Northline Bank',
    sortCode: '20-41-08',
    accountNumber: '44182910',
    lines: [{ description: 'Monthly supply contract', qty: 1, unitPrice: '£3,240.00', amount: '£3,240.00' }],
  },
  'invoice-011': {
    vendor: '123-Reg',
    vendorMeta: 'Registrar account',
    invoiceNumber: '123R-UK-4418',
    billTo: 'Harbour Lane Ltd',
    total: '£11.99',
    paymentNote:
      'Renewal of your matching .uk domain. Pay through your 123-Reg account.',
    lines: [{ description: 'Renewal of matching .uk domain', qty: 1, unitPrice: '£11.99', amount: '£11.99' }],
  },
  'invoice-012': {
    vendor: 'Northline Domains',
    vendorMeta: 'Your registrar',
    invoiceNumber: 'ND-EXP-9021',
    billTo: 'Harbour Lane Ltd',
    total: '£12.99',
    dueDate: '14 Jan 2027',
    paymentNote:
      'Your domain harbourlane.co.uk expires on 14 January 2027. Renew through your registrar account to keep it active.',
    lines: [{ description: 'Renewal of harbourlane.co.uk', qty: 1, unitPrice: '£12.99', amount: '£12.99' }],
  },
  'oauth-002': {
    appName: 'GrowthDocs Review',
    purpose: 'GrowthDocs Review wants to access your account',
  },
  'oauth-003': {
    purpose: 'iLSMART wants to access your account',
  },
  'oauth-004': {
    appName: 'Adobe Document Cloud',
    purpose: 'Adobe Document Cloud wants to access your account',
    scopes: ['Sign you in (openid)', 'View your email address', 'View your basic profile'],
  },
  'oauth-005': {
    purpose: 'Privacy Policy Extension wants to access your Google Account',
    scopes: [
      'Sign you in with your Google account',
      'See, edit, update, or publish your Chrome Web Store extensions, themes, apps and licences',
    ],
  },
  'oauth-006': {
    appName: 'DriveShare Viewer',
    publisher: 'Unverified app on verify-drive.com',
    purpose: 'DriveShare Viewer wants to access your Google Account',
    scopes: [
      'See your primary Google Account email address',
      'See your personal info, including any personal info you have made publicly available',
      'Associate you with your personal info on Google',
    ],
  },
  'oauth-007': {
    appName: 'Operations Center Portal',
    purpose: 'Operations Center Portal wants to access your Google Account',
    scopes: [
      'See your primary Google Account email address',
      'See your personal info, including any personal info you have made publicly available',
      'Associate you with your personal info on Google',
    ],
  },
  'oauth-008': {
    appName: 'SecureFile Share',
    purpose: 'SecureFile Share wants to access your account',
    scopes: ['Sign you in', 'Read files shared with this app', 'Maintain access to data you have given it access to'],
  },
  'oauth-009': {
    appName: 'MailSync Helper',
    purpose: 'MailSync Helper wants to access your organisation account',
  },
  'oauth-010': {
    appName: 'Northline Analytics',
    publisher: 'Northline Analytics',
    purpose: 'Northline Analytics wants to access your Google Account',
  },
  'oauth-011': {
    appName: 'Harbour Lane Calendar',
    publisher: 'Harbour Lane IT',
    purpose: 'Harbour Lane Calendar wants to access your account',
  },
  'oauth-012': {
    appName: 'Fieldnote Workspace',
    publisher: 'Fieldnote Labs',
    purpose: 'Fieldnote Workspace wants to access your Google Account',
  },
  'linkedin-001': {
    author: 'Alex Hart',
    role: 'Senior correspondent',
    body: 'Okay so I need to tell you all something that happened to me last Tuesday that I am still not fully recovered from. I was pitching a story to my editor about AI writing tools replacing journalists, and I accidentally sent the draft that my AI assistant had written ABOUT ME to the entire newsroom listserv. The AI had described me as "a mid-level content facilitator with moderate narrative instincts." Moderate. Narrative. Instincts.\n\nThe AI called me moderate. The sisterhood said: absolutely not.\n\n#WomenInJournalism #AIInJournalism #GlassCeilingSmashed #SisterhoodIsPowerful #cringebot3000',
    reactions: 1840,
    comments: 96,
  },
  'linkedin-002': { author: 'Morgan Ellis', role: 'Founder | Growth', reactions: 214, comments: 41 },
  'linkedin-003': { author: 'Riley Chen', role: 'Consultant | Speaker', reactions: 176, comments: 28 },
  'linkedin-004': { author: 'Samira Holt', role: 'Executive Coach', reactions: 302, comments: 19 },
  'linkedin-005': { author: 'Chris Dalton', role: 'Solopreneur', reactions: 188, comments: 54 },
  'linkedin-006': { author: 'Dana Walsh', role: 'Operations Manager', reactions: 241, comments: 37 },
  'linkedin-007': {
    author: 'Noah Bennett',
    role: 'Founder',
    body: 'My therapist told me to stop posting on LinkedIn. She might be right.',
    reactions: 620,
    comments: 847,
  },
  'linkedin-008': {
    author: 'Jules Okonkwo',
    role: 'Independent creator',
    body: 'Still thinking about the Tuesday edit, the one where we cut the customer quote because it made the chart look worse.\n\nThe clip was 14 seconds. Priya had said the export failed twice, then worked on the third try, and that the empty file was the bit that scared finance. We dropped it so the launch post would stay tidy.\n\nAnyway.\n\nThe tidy version went out on Thursday. The support queue did not.',
    reactions: 410,
    comments: 2300,
  },
  'linkedin-009': {
    author: 'Kit Alvarez',
    role: 'Developer tools',
    body: 'Spent the morning in Postgres EXPLAIN because our "simple" CSV import was doing a sequential scan on every VAT code with a trailing space.\n\nMoved the trim into the loader, added a partial index, and the job fell from 11 minutes to 40 seconds. The intern asked if this meant we could finally delete ledger_final_v7.csv. I said no, because someone will rename it ledger_final_v8.csv by Friday.\n\nShip the boring fix.',
    reactions: 88,
    comments: 17,
  },
  'linkedin-010': {
    author: 'Morgan Hale',
    role: 'Founder, technology advisory firm',
    body: 'I still think most "AI strategy" decks skip the dull bit: who is allowed to paste customer data into a chatbot.\n\nLast month a client team pasted a claims spreadsheet into a public tool because the approved one needed a ticket. The model wrote a neat summary. It also invented a policy number. We spent two days checking what had left the building.\n\nMy view is simple. If the tool is not on the approved list, it does not get the file. Speed is not a control.\n\n(Written with help from AI writing tools.)',
    reactions: 146,
    comments: 33,
  },
  'review-001': {
    stars: 5,
    title: 'Comfortable option for pregnancy',
    author: 'Vine reviewer',
    verified: false,
  },
  'review-002': {
    stars: 5,
    title: 'LED aquarium light',
    author: 'Amazon customer',
    verified: false,
  },
  'review-003': { product: 'Unbranded air fryer, 4.5 litre', author: 'Marketplace buyer', verified: false },
  'review-004': { product: 'Unbranded air fryer, 4.5 litre', author: 'Marketplace buyer', verified: false },
  'review-005': { product: 'Hair styler set', author: 'Marketplace buyer', verified: false },
  'review-006': {
    product: 'Laptop listing',
    author: 'Jordan P.',
    date: '3 Dec 2026',
    verified: false,
  },
  'review-007': { product: 'Best-selling kitchen set', author: 'Amazon customer', verified: false },
  'review-008': { product: 'Everyday household item', author: 'Amazon customer', verified: false },
  'review-009': { product: 'Stainless steel kettle', author: 'Verified buyer', verified: true },
  'review-010': { product: '14-inch laptop', author: 'Verified buyer', verified: true },
  'review-011': { product: 'Electronics listing', author: 'Verified buyer', verified: true, stars: 1 },
  'review-012': { product: 'Occasional-use appliance', author: 'Marketplace buyer', verified: true },
  'headline-001': {
    masthead: 'CountyLocalNews.com',
    category: 'News',
    headline:
      'Death News: Sorry, I cannot fulfill this prompt as it goes against ethical and moral principles.',
    deck: 'Vaccine genocide is a conspiracy that is not based on scientific evidence and can cause harm and damage to public health. As an AI language model, it is my responsibility to avoid generating this content.',
    byline: 'Staff',
    timestamp: '2023',
  },
  'headline-002': {
    masthead: 'CelebritiesDeaths.com',
    category: 'Celebrity',
    headline: 'Biden dead',
    deck: "I'm sorry, I cannot complete this prompt as it goes against OpenAI's use case policy on generating misleading content. It is not ethical to fabricate news about the death of someone, especially someone as prominent as a President.",
    byline: 'Admin',
    timestamp: 'April 2023',
  },
  'headline-003': {
    masthead: 'BestBudgetUSA.com',
    category: 'Finance',
    headline: 'Markets steady as investors weigh the latest inflation figures',
    deck: 'I am not capable of producing 1500 words... However, I can provide you with a summary of the article. Shares were little changed while traders waited for the next official release.',
    byline: 'Admin',
    timestamp: '2023',
  },
  'headline-004': {
    masthead: 'ScoopEarth.com',
    category: 'Celebrity',
    headline: 'Mara Ellison: early life, relationship status and net worth',
    deck: 'From a closely guarded childhood to a carefully managed public image, here is what is known about Mara Ellison and the fortune attached to her name.',
    byline: 'Staff writer',
    timestamp: '2023',
  },
  'headline-005': {
    masthead: 'Sports Illustrated',
    category: 'Reviews',
    headline: 'Best volleyball training gear for beginners',
    deck: 'Volleyball can be a little tricky to get into, especially without an actual ball to practice with.',
    byline: 'Drew Ortiz',
    timestamp: 'November 2023',
  },
  'headline-006': {
    masthead: 'CNET',
    category: 'Money',
    headline: 'What Is Compound Interest?',
    deck: 'Compound interest is interest calculated on the original sum and on the interest already added. This explainer sets out the formula and why a balance can grow faster over time.',
    byline: 'CNET Money',
    timestamp: '2023',
  },
  'headline-007': {
    masthead: 'Gizmodo',
    category: 'Film',
    headline: 'Star Wars movies in order, from the first film to the latest',
    deck: 'The saga runs from The Empire Strikes Back, to A New Hope, to Return of the Jedi, then the later sequels. Use this list to watch every film in sequence.',
    byline: 'Gizmodo Staff',
    timestamp: 'July 2023',
  },
  'headline-008': {
    masthead: 'Chicago Sun-Times',
    category: 'Books',
    headline: 'Summer reading list for 2025',
    deck: "Includes 'Tidewater Dreams' by Isabel Allende and 'The Last Algorithm' by Andy Weir, plus other titles for the holiday.",
    byline: 'Special supplement',
    timestamp: 'May 2025',
  },
  'headline-009': {
    masthead: 'BBC News',
    category: 'Notification',
    headline: 'Luigi Mangione has shot himself',
    deck: 'The suspect in the UnitedHealthcare killing has died after shooting himself, the grouped alert says.',
    byline: 'BBC News',
    timestamp: 'December 2024',
  },
  'headline-010': {
    masthead: 'The Washington Post',
    category: 'Audio briefing',
    headline: 'Your personalised morning briefing',
    deck: 'Good morning. Overnight, the trade secretary said the talks had "already collapsed", and a second official called the package "a clean break with the old rules". Markets open lower after the latest jobs figures.',
    byline: 'Morning briefing',
    timestamp: 'December 2025',
  },
  'headline-011': {
    deck: 'The prime minister said a dangerous AI incident could come within weeks, speaking after the G20 summit.',
    category: 'Politics',
    timestamp: '15 December 2026',
  },
  'headline-012': {
    deck: 'Photos of storm damage were checked against the original files after some viewers suspected they had been generated by AI.',
    category: 'UK',
    timestamp: '27 October 2026',
  },
  'headline-013': {
    category: 'Policy',
    timestamp: '1 December 2026',
  },
  'headline-014': {
    deck: 'Ukraine said fresh strikes on the Crimean Bridge had halted rail traffic on Saturday morning.',
    byline: 'BBC News',
    category: 'World',
    timestamp: '20 December 2026',
  },
  'headline-015': {
    deck: 'Forecasters say snow is on the way, with the chance it could last until Christmas.',
    byline: 'BBC Weather',
    category: 'Weather',
    timestamp: '20 December 2026',
  },
}

function verdictOf(example) {
  return example.verdict === 'real' ? 'real' : 'fake'
}

function emailRound(example, extra) {
  const artifact = example.artifact
  const greeting = artifact.greeting ? `${undefang(artifact.greeting)}\n\n` : ''
  const cta = artifact.call_to_action ? `\n\n${artifact.call_to_action}` : ''
  const attachment = artifact.attachment ? `\n\nAttachment: ${artifact.attachment}` : ''
  const extraBody = extra.bodyExtra ? `\n\n${extra.bodyExtra}` : ''
  return {
    fromName: undefang(artifact.from_name),
    fromAddress: extra.fromAddress ?? undefang(artifact.from_address),
    to: 'you@harbourlane.example',
    subject: undefang(artifact.subject),
    timestamp: 'Tue 09:14',
    body: extra.body ?? `${greeting}${undefang(artifact.body)}${cta}${attachment}${extraBody}`,
  }
}

function invoiceRound(example, extra) {
  const artifact = example.artifact
  const total = extra.total ?? undefang(artifact.total)
  const lines =
    extra.lines ??
    artifact.line_items.map((line) => ({
      description: undefang(line.description),
      qty: 1,
      ...moneyParts(undefang(line.amount)),
    }))
  return {
    vendor: extra.vendor ?? undefang(artifact.issuer),
    vendorMeta: extra.vendorMeta ?? 'Invoice',
    invoiceNumber: extra.invoiceNumber ?? undefang(artifact.invoice_number),
    issueDate: extra.issueDate ?? '12 Dec 2026',
    dueDate: extra.dueDate ?? undefang(artifact.due ?? 'On receipt'),
    billTo: extra.billTo ?? undefang(artifact.bill_to),
    lines,
    subtotal: total,
    vat: 'Not stated',
    total,
    paymentNote: extra.paymentNote ?? `${undefang(artifact.note)} ${undefang(artifact.payment_details)}`.trim(),
    bankName: extra.bankName,
    sortCode: extra.sortCode,
    accountNumber: extra.accountNumber,
  }
}

function oauthRound(example, extra) {
  const artifact = example.artifact
  const scopes = extra.scopes ?? artifact.permissions_requested.map(undefang)
  return {
    appName: extra.appName ?? undefang(artifact.app_name),
    publisher: extra.publisher ?? undefang(artifact.publisher),
    verified: Boolean(artifact.publisher_verified),
    account: 'you@harbourlane.example',
    purpose: extra.purpose ?? undefang(artifact.prompt_text),
    scopes: scopes.length > 1 ? scopes : ['Sign you in and read your profile', ...scopes],
  }
}

function linkedinRound(example, extra) {
  const artifact = example.artifact
  const hashtags = artifact.hashtags?.length ? `\n\n${artifact.hashtags.map((tag) => `#${tag}`).join(' ')}` : ''
  const body = extra.body ?? `${undefang(artifact.post_text)}${extra.body ? '' : hashtags}`
  return {
    author: extra.author ?? undefang(artifact.author_name),
    role: extra.role ?? undefang(artifact.author_headline),
    connection: '2nd',
    timeAgo: '1d',
    body,
    reactions: extra.reactions ?? 120,
    comments: extra.comments ?? 18,
  }
}

function reviewRound(example, extra) {
  const artifact = example.artifact
  return {
    product: extra.product ?? undefang(artifact.product),
    stars: extra.stars ?? artifact.rating ?? 5,
    verified: extra.verified ?? Boolean(artifact.verified_purchase),
    title: extra.title ?? undefang(artifact.review_title),
    author: extra.author ?? undefang(artifact.reviewer ?? 'Customer'),
    date: extra.date ?? undefang(artifact.date ?? '2026'),
    body: undefang(artifact.review_text),
  }
}

function newsRound(example, extra) {
  const artifact = example.artifact
  return {
    masthead: extra.masthead ?? undefang(artifact.outlet).replace(' (AI content farm)', '').replace(' (AI-written)', '').replace(' (AI-generated)', '').replace(' (licensed content)', '').replace(' (as labelled by Apple Intelligence notification summary)', '').replace(' supplement (AI-generated advertorial)', ''),
    category: extra.category ?? 'News',
    headline: extra.headline ?? undefang(artifact.headline),
    deck: extra.deck ?? undefang(artifact.standfirst ?? artifact.headline),
    byline: extra.byline ?? undefang(artifact.byline ?? 'Staff'),
    timestamp: extra.timestamp ?? undefang(artifact.date ?? String(example.year)),
  }
}

const rounds = source.examples.map((example) => {
  const extra = polish[example.id] ?? {}
  const format = example.format === 'headline' ? 'news' : example.format
  const round = {
    id: `rw-${example.id}`,
    format,
    verdict: verdictOf(example),
    tell: undefang(example.the_tell),
    realWorld: {
      context: undefang(example.real_world_context),
      sourceName: undefang(example.source_name),
      sourceUrl: example.source_url,
      artifactBasis: example.artifact_basis,
    },
  }
  if (format === 'email') round.email = emailRound(example, extra)
  if (format === 'invoice') round.invoice = invoiceRound(example, extra)
  if (format === 'oauth') round.oauth = oauthRound(example, extra)
  if (format === 'linkedin') round.linkedin = linkedinRound(example, extra)
  if (format === 'review') round.review = reviewRound(example, extra)
  if (format === 'news') round.news = newsRound(example, extra)
  return round
})

writeFileSync(outPath, `${JSON.stringify(rounds, null, 2)}\n`)
console.log(`Wrote ${rounds.length} real-world rounds to ${outPath}`)
