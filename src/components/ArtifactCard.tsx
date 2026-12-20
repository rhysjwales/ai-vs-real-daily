import type { Round } from '../types'
import { FORMAT_LABELS } from '../lib/formats'

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function stars(count: number): string {
  return '★★★★★'.slice(0, count) + '☆☆☆☆☆'.slice(0, 5 - count)
}

export function ArtifactCard({ round }: { round: Round }) {
  return (
    <article className="artifact">
      <div className="artifact-label">
        <span>{FORMAT_LABELS[round.format]}</span>
        <span>Inspect the details</span>
      </div>
      {round.format === 'email' && round.email ? <EmailView round={round} /> : null}
      {round.format === 'invoice' && round.invoice ? <InvoiceView round={round} /> : null}
      {round.format === 'oauth' && round.oauth ? <OauthView round={round} /> : null}
      {round.format === 'linkedin' && round.linkedin ? <LinkedinView round={round} /> : null}
      {round.format === 'review' && round.review ? <ReviewView round={round} /> : null}
      {round.format === 'news' && round.news ? <NewsView round={round} /> : null}
    </article>
  )
}

function EmailView({ round }: { round: Round }) {
  const email = round.email!
  return (
    <div className="email-chrome">
      <div className="email-from">
        <div className="avatar">{initials(email.fromName)}</div>
        <div>
          <strong>{email.fromName}</strong>
          <div className="email-meta">{email.fromAddress}</div>
          <div className="email-meta">To {email.to}</div>
        </div>
        <div className="email-meta" style={{ marginLeft: 'auto' }}>
          {email.timestamp}
        </div>
      </div>
      <h2 className="email-subject">{email.subject}</h2>
      <div className="email-body">{email.body}</div>
    </div>
  )
}

function InvoiceView({ round }: { round: Round }) {
  const invoice = round.invoice!
  return (
    <div className="invoice-chrome">
      <div className="invoice-head">
        <div>
          <h2 className="invoice-vendor">{invoice.vendor}</h2>
          <div className="invoice-meta">{invoice.vendorMeta}</div>
        </div>
        <div className="invoice-meta">
          <div>Invoice {invoice.invoiceNumber}</div>
          <div>Issued {invoice.issueDate}</div>
          <div>Due {invoice.dueDate}</div>
        </div>
      </div>
      <p className="invoice-meta">Bill to {invoice.billTo}</p>
      <table className="invoice-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={line.description}>
              <td>
                {line.description}
                <div className="invoice-meta">{line.unitPrice} each</div>
              </td>
              <td>{line.qty}</td>
              <td>{line.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="invoice-meta">Subtotal {invoice.subtotal}</div>
      <div className="invoice-meta">VAT {invoice.vat}</div>
      <div className="invoice-total">
        <span>Total</span>
        <span>{invoice.total}</span>
      </div>
      <div className="bank-box">
        <strong>Payment note</strong>
        <p>{invoice.paymentNote}</p>
        {invoice.bankName ? (
          <p className="invoice-meta">
            {invoice.bankName}
            {invoice.sortCode ? ` · Sort code ${invoice.sortCode}` : ''}
            {invoice.accountNumber ? ` · Account ${invoice.accountNumber}` : ''}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function OauthView({ round }: { round: Round }) {
  const oauth = round.oauth!
  return (
    <div className="oauth-chrome">
      <div className="oauth-dialog">
        <div className="oauth-top">
          <div className="email-meta">Permissions requested · mock consent screen</div>
          <h2 className="email-subject">{oauth.appName}</h2>
          <p>
            {oauth.publisher}{' '}
            <span className={`badge ${oauth.verified ? 'ok' : 'warn'}`}>
              {oauth.verified ? 'Verified publisher' : 'Unverified publisher'}
            </span>
          </p>
          <p className="email-meta">Signed in as {oauth.account}</p>
          <p>{oauth.purpose}</p>
        </div>
        <div className="oauth-scopes">
          <strong>This app would like to:</strong>
          <ul>
            {oauth.scopes.map((scope) => (
              <li key={scope}>{scope}</li>
            ))}
          </ul>
        </div>
        <div className="oauth-actions" aria-hidden="true">
          <span>Cancel</span>
          <span className="accept">Accept</span>
        </div>
      </div>
    </div>
  )
}

function LinkedinView({ round }: { round: Round }) {
  const post = round.linkedin!
  return (
    <div className="linkedin-chrome">
      <div className="linkedin-head">
        <div className="avatar">{initials(post.author)}</div>
        <div>
          <div className="linkedin-name">{post.author}</div>
          <div className="email-meta">{post.role}</div>
          <div className="email-meta">
            {post.connection} · {post.timeAgo}
          </div>
        </div>
      </div>
      <p className="linkedin-body">{post.body}</p>
      <div className="linkedin-reactions">
        {post.reactions} reactions · {post.comments} comments
      </div>
    </div>
  )
}

function ReviewView({ round }: { round: Round }) {
  const review = round.review!
  return (
    <div className="review-chrome">
      <div className="email-meta">{review.product}</div>
      <div className="stars" aria-label={`${review.stars} out of 5 stars`}>
        {stars(review.stars)}
      </div>
      <h2 className="email-subject">{review.title}</h2>
      <div className="review-meta">
        {review.author} · {review.date}{' '}
        <span className={`badge ${review.verified ? 'ok' : 'warn'}`}>
          {review.verified ? 'Verified purchase' : 'Unverified purchase'}
        </span>
      </div>
      <p className="review-body">{review.body}</p>
    </div>
  )
}

function NewsView({ round }: { round: Round }) {
  const news = round.news!
  return (
    <div className="news-chrome">
      <div className="news-mast">
        <span>{news.masthead}</span>
        <span>{news.category}</span>
      </div>
      <h2 className="news-headline">{news.headline}</h2>
      <p className="news-deck">{news.deck}</p>
      <p className="email-meta">
        {news.byline} · {news.timestamp}
      </p>
    </div>
  )
}
