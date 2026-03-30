import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
// import { Shield } from 'lucide-react'
// import logo from '@/assets/logo.png'

const NAV_LINKS = [
  { label: '首页',     to: '/' },
  { label: '金库大厅', to: '/hall' },
  { label: 'Docs',    to: '/docs' },
]

// 这两个页面右侧显示 Launch App 而不是连接钱包
const LANDING_PAGES = ['/', '/docs']

export default function Navbar() {
  const location = useLocation()
  const navigate  = useNavigate()

  const isLandingPage = LANDING_PAGES.includes(location.pathname)

  return (
    <nav className="fixed top-0 left-0 right-0 z-[200] h-[62px] flex items-center px-10 bg-bg-base/88 backdrop-blur-2xl saturate-[1.2] 
         border-b border-border shadow-[0_1px_0_rgba(255,255,255,0.03)]"
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 font-display text-xl text-text-primary mr-9">
      {/* <img src={logo} alt="DeadSwitch" className="w-[30px] h-[30px] object-contain" /> */}
        DeadSwitch
      </Link>

      {/* 导航链接 */}
      <ul className="flex items-center gap-0.5 list-none">
        {NAV_LINKS.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={`px-4 py-1.5 text-sm rounded-sm transition-all cursor-pointer ${
                location.pathname === link.to
                  ? 'text-text-primary bg-bg-elevated'
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated'
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* 右侧按钮组 */}
      <div className="ml-auto flex items-center gap-2.5">

        {/* Docs ghost 按钮 */}
        <button
          onClick={() => navigate('/docs')}
          className="px-4 py-1.5 text-sm font-medium text-text-secondary border border-border-bright 
            rounded-sm bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_3px_rgba(0,0,0,0.3)] 
            hover:border-border-focus hover:text-text-primary transition-all"
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = '#6B6355'
            ;(e.currentTarget as HTMLElement).style.color = '#EDE8DF'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = '#3E3A33'
            ;(e.currentTarget as HTMLElement).style.color = '#9A9287'
          }}
        >
          Docs
        </button>

        {/* 首页 / Docs：显示 Launch App；其他页面：显示连接钱包 */}
        {isLandingPage ? (
          <button
            onClick={() => navigate('/hall')}
            className="px-5 py-[7px] text-sm font-semibold text-bg-base bg-accent border border-accent-bright 
              rounded-sm shadow-[0_0_18px_rgba(200,169,110,0.22),inset_0_1px_0_rgba(255,255,255,0.18)] 
              hover:bg-accent-bright hover:-translate-y-px transition-all duration-200"
          >
            Launch App 
          </button>
        ) : (
          <ConnectButton
            label="连接钱包"
            accountStatus="avatar"
            chainStatus="none"
            showBalance={false}
          />
        )}
      </div>
    </nav>
  )
}