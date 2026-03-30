import { Link } from 'react-router-dom'

type InternalLink = { label: string; to: string }
type ExternalLink = { label: string; href: string }
type NavLink = InternalLink | ExternalLink

const LINKS: NavLink[] = [
  { label: '文档',     to: '/docs' },
  { label: '审计报告', href: '#' },
  { label: 'GitHub',  href: 'https://github.com' },
  { label: 'Twitter', href: 'https://twitter.com' },
]

export default function Footer() {
  return (
    <footer className="bg-bg-inset border-t border-border px-10 py-9">
      <div className="max-w-[1040px] mx-auto flex items-center justify-between">
        <div className="font-display text-[18px] text-text-muted">DeadSwitch</div>
        <div className="flex gap-5">
          {LINKS.map((l) =>
            'to' in l ? (
              <Link key={l.label} to={l.to} className="text-[13px] text-text-muted hover:text-text-secondary transition-colors duration-[180ms]">
                {l.label}
              </Link>
            ) : (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="text-[13px] text-text-muted hover:text-text-secondary transition-colors duration-[180ms]">
                {l.label}
              </a>
            )
          )}
        </div>
        <div className="font-mono text-[11px] text-text-muted">Ethereum Mainnet · v1.0.0</div>
      </div>
    </footer>
  )
}