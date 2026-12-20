import type { Theme } from '../types'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  onHome: () => void
}

export function Header({ theme, onToggleTheme, onHome }: HeaderProps) {
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={onHome} style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', color: 'inherit' }}>
        <span className="brand-kicker">Daily puzzle</span>
        <h1>AI vs Real</h1>
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={onToggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      >
        {theme === 'light' ? '◐' : '◑'}
      </button>
    </header>
  )
}
