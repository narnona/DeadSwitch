import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FACTORY_ADDRESS, SEPOLIA_CHAIN_ID } from '@/lib/contracts'
import { etherscanAddressUrl, shortenAddress } from '@/lib/utils'

// icons
import iconRepeat from '@/assets/icons/repeat.png'
import iconWarning from '@/assets/icons/warning.png'
import iconLock from '@/assets/icons/lock.png'
import iconClock from '@/assets/icons/clock.png'
import iconValueBD from '@/assets/icons/value-bd.png'

// ── Scroll reveal hook ──
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add('visible') },
      { threshold: 0.1 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

const TOC_ITEMS = [
  { id: 'intro', title: '什么是 DeadSwitch' },
  { id: 'mechanism', title: '工作机制' },
  { id: 'guide', title: '使用指南', subs: ['持有者操作', '受益人操作'] },
  { id: 'best-practices', title: '最佳实践' },
  { id: 'contracts', title: '合约信息' },
  { id: 'security', title: '安全与风险' },
  { id: 'faq', title: '常见问题' },
]

const FAQS = [
  {
    q: 'DeadSwitch 如何判断持有者是否发生意外？',
    a: '它不做任何判断。DeadSwitch 只关心时间，不关心原因。截止时间到了，受益人就可以领取——无论原因是持有者发生意外、忘记续期还是主动放弃。这是设计的核心，避免引入任何主观判断或链下数据依赖。',
  },
  {
    q: '我可以为同一个受益人设置多个条目吗？',
    a: '可以。每个条目独立配置，同一受益人可以出现在多个条目中，分别对应不同的资产类型或截止时间。',
  },
  {
    q: '条目进入 Claimable 后，Owner 还能取消吗？',
    a: '可以。只要受益人尚未完成领取，Owner 随时可以取消条目，资产退回 Owner 地址。一旦受益人的领取交易上链，Owner 将无法干预。',
  },
  {
    q: '金库中的资产在续期期间是否仍由我掌控？',
    a: '是的。在截止时间到达且受益人未领取之前，Owner 对金库拥有完全控制权，可以随时增减金额或取消条目。资产由合约托管，但所有权逻辑完全属于 Owner。',
  },
  {
    q: 'DeadSwitch 收取费用吗？',
    a: 'DeadSwitch 在添加条目时会收取少量协议费，但每个金库享有一定的免费额度。条目一旦添加成功，后续对该条目的所有操作（续期、修改金额、取消、领取）均不再收取协议费。另外，所有链上操作仍需支付以太坊网络的 Gas 费，该费用与 DeadSwitch 无关。',
  },
  {
    q: '如果我想更换受益人地址怎么办？',
    a: '取消旧条目（资产退回你的地址），然后新建一个条目并指定新的受益人地址即可。受益人地址一经设置不可修改，只能通过取消重建来变更。',
  },
]

const RISKS = [
  { icon: iconWarning, title: '私钥丢失风险', desc: '若你丢失钱包私钥，金库中的资产将只能通过继承条目流出，Owner 操作权将永久失去。' },
  { icon: iconLock, title: '合约不可升级', desc: '合约一经部署无法升级或修改。任何 bug 发现后只能部署新版合约并迁移资产。' },
  { icon: iconClock, title: '截止时间误触发', desc: '若忘记续期，受益人将在截止时间后可领取资产。建议提前设置日历提醒，勿拖至最后。' },
  { icon: iconValueBD, title: '资产价值波动', desc: '继承条目以代币数量为单位，而非法币价值。市场波动可能影响受益人最终获得的资产实际价值。' },
]

export default function Docs() {
  const [activeTab, setActiveTab] = useState<'owner' | 'beneficiary'>('owner')
  const [openFaq, setOpenFaq] = useState<number>(0)
  const [openPractice, setOpenPractice] = useState<number | null>(null)
  const [activeToc, setActiveToc] = useState('intro')

  const location = useLocation()

  // Scroll to hash on load / hash change
  useEffect(() => {
    const hash = location.hash.replace('#', '')
    if (hash) {
      const el = document.getElementById(hash)
      if (el) {
        setTimeout(() => {
          const top = el.getBoundingClientRect().top + window.scrollY - 100
          window.scrollTo({ top, behavior: 'smooth' })
          setActiveToc(hash)
        }, 100)
      }
    }
  }, [location.hash])

  const introRef = useReveal()
  const mechanismRef = useReveal()
  const guideRef = useReveal()
  const bestPracticesRef = useReveal()
  const contractsRef = useReveal()
  const securityRef = useReveal()
  const faqRef = useReveal()

  // TOC scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['intro', 'mechanism', 'guide', 'best-practices', 'contracts', 'security', 'faq']
      for (const id of sections) {
        const el = document.getElementById(id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 120) {
            setActiveToc(id)
          }
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 100
      window.scrollTo({ top, behavior: 'smooth' })
      window.history.replaceState(null, '', `#${id}`)
      setActiveToc(id)
    }
  }

  return (
    <div className="pt-[62px]">
      {/* ── Page Hero ── */}
      <div className="relative bg-bg-surface border-b border-border px-10 py-14 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent to-transparent" />
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(60,56,48,0.3) 27px, rgba(60,56,48,0.3) 28px)',
            maskImage: 'radial-gradient(ellipse 80% 100% at 50% 50%, black 20%, transparent 80%)',
          }}
        />
        <div className="max-w-[720px] mx-auto relative z-10">
          <span className="block text-[11px] uppercase tracking-[1.8px] text-accent mb-[14px]">文档 · DeadSwitch</span>
          <h1 className="font-display text-[clamp(36px,5vw,60px)] leading-[1.05] tracking-[-1.5px] text-text-primary mb-[18px]">
            你需要知道的<em className="not-italic text-accent">一切。</em>
          </h1>
          <p className="text-[16px] text-text-secondary max-w-[540px] leading-[1.8]">
            DeadSwitch 的工作机制、操作指南、合约信息与常见问题。所有内容基于已部署的合约，可独立验证。
          </p>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-10 lg:gap-14 items-start">

          {/* ── Sticky TOC ── */}
          <aside className="hidden lg:block sticky top-[82px]">
            <div className="text-[10px] uppercase tracking-[1.5px] text-text-muted mb-[14px] pb-[10px] border-b border-border">
              目录
            </div>
            <ul className="flex flex-col gap-[2px]">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={[
                      'w-full text-left px-[10px] py-[6px] text-[13px] rounded-[5px] border-l-2 transition-all duration-[180ms]',
                      activeToc === item.id
                        ? 'text-accent border-l-accent bg-accent/10'
                        : 'text-text-muted border-l-transparent hover:text-text-secondary hover:bg-bg-elevated',
                    ].join(' ')}
                  >
                    {item.title}
                  </button>
                  {item.subs && (
                    <div className="ml-2 mt-1 space-y-1">
                      {item.subs.map((sub) => (
                        <button
                          key={sub}
                          onClick={() => scrollToSection(item.id)}
                          className="w-full text-left pl-5 py-1 text-[12px] text-text-muted hover:text-text-secondary transition-colors"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </aside>

          {/* ── Main Content ── */}
          <main className="flex flex-col">

            {/* INTRO */}
            <section ref={introRef} id="intro" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">简介</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                什么是 DeadSwitch？
              </h2>
              <div className="text-[15px] text-text-secondary leading-[1.8] max-w-[660px]">
                <p className="mb-[16px]">
                  DeadSwitch 是一个部署在以太坊上的链上资产继承协议。当持有链上资产的人发生意外，资产将永久锁死在钱包中。为此，持有者可能事先托管给第三方或把私钥提前告知给受益人，这些都引入了<strong className="text-text-primary font-semibold">信任假设</strong>。而 DeadSwitch 将通过智能合约解决这个问题。
                </p>
                <p className="mb-[16px]">
                  核心机制极其简单：持有者事先安排好继承条目，每个继承条目需要设置：受益人、资产数量和截止时间。到期后受益人即可领取资产，而在受益人尚未领取之前，Owner 可以随时<strong className="text-text-primary font-semibold">续期</strong>延长截止时间，续期次数无限制。
                </p>
                <p>
                  DeadSwitch 不判断持有者在现实世界是否发生意外——它只关心时间。这避免了引入任何链下预言机或主观判断，协议完全由代码执行。
                </p>
              </div>
              <div className="mt-5 bg-accent/10 border border-accent/20 rounded-[10px] p-4">
                <div className="text-[13px] font-semibold text-accent mb-[6px]">⚠️ 非托管协议</div>
                <p className="text-[13px] text-text-secondary leading-[1.7] m-0">
                  任何第三方均无法访问你的资产。所有操作均需私钥签名，请务必妥善保管钱包助记词。
                </p>
              </div>
            </section>

            {/* MECHANISM */}
            <section ref={mechanismRef} id="mechanism" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">机制</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                截止时间与续期
              </h2>
              <div className="text-[15px] text-text-secondary leading-[1.8] max-w-[660px]">
                <p className="mb-[16px]">
                  每个继承条目在创建时设定一个截止时间。<strong className="text-text-primary font-semibold">截止时间到达后</strong>，对应受益人即可自行连接钱包、进入金库页面完成领取。
                </p>
                <p className="mb-[16px]">
                  在受益人领取之前，Owner 可以随时点击「续期」将截止时间延长到未来某个日期。除此之外，还可以<strong className="text-text-primary font-semibold">增加或减少金额</strong>，以及<strong className="text-text-primary font-semibold">取消条目</strong>将资产全额退回自己的地址。
                </p>
              </div>

              {/* Mechanism Diagram */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-[1px] bg-border border border-border rounded-[10px] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
                <div className="bg-bg-card p-5 text-center">
                  <div className="text-[22px] mb-[10px]">🏛️</div>
                  <div className="text-[13px] font-semibold text-text-primary mb-[6px]">创建金库 & 添加条目</div>
                  <div className="text-[12px] text-text-muted leading-[1.6]">指定受益人地址、资产金额与截止时间</div>
                </div>
                <div className="flex items-center justify-center bg-bg-inset px-2 text-text-muted text-[18px] shadow-[inset_1px_0_0_var(--border),inset_-1px_0_0_var(--border)]">
                  →
                </div>
                <div className="bg-bg-card p-5 text-center">
                  {/* <div className="text-[22px] mb-[10px]">↻</div> */}
                  <img src={iconRepeat} className="w-8 h-8 mb-[10px] mx-auto" />
                  <div className="text-[13px] font-semibold text-text-primary mb-[6px]">截止前随时续期</div>
                  <div className="text-[12px] text-text-muted leading-[1.6]">Owner 延长截止时间，资产保持锁定</div>
                </div>
                <div className="hidden md:flex items-center justify-center bg-bg-inset px-2 text-text-muted text-[18px] shadow-[inset_1px_0_0_var(--border),inset_-1px_0_0_var(--border)]">
                  →
                </div>
                <div className="bg-bg-card p-5 text-center">
                  <div className="text-[22px] mb-[10px]">🎁</div>
                  <div className="text-[13px] font-semibold text-text-primary mb-[6px]">到期后受益人领取</div>
                  <div className="text-[12px] text-text-muted leading-[1.6]">截止时间到达，受益人可自助完成领取</div>
                </div>
              </div>
            </section>

            {/* GUIDE */}
            <section ref={guideRef} id="guide" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">使用指南</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[24px]">
                分步操作说明
              </h2>

              {/* Guide Tabs */}
              <div className="flex mb-6 border border-border rounded-[10px] overflow-hidden bg-bg-inset shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]">
                <button
                  onClick={() => setActiveTab('owner')}
                  className={[
                    'flex-1 py-[10px] px-4 text-[13px] font-medium text-center border-r border-border transition-all duration-[180ms]',
                    activeTab === 'owner'
                      ? 'bg-bg-elevated text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                      : 'text-text-muted hover:text-text-secondary hover:bg-bg-elevated',
                  ].join(' ')}
                >
                  持有者（Owner）
                </button>
                <button
                  onClick={() => setActiveTab('beneficiary')}
                  className={[
                    'flex-1 py-[10px] px-4 text-[13px] font-medium text-center transition-all duration-[180ms]',
                    activeTab === 'beneficiary'
                      ? 'bg-bg-elevated text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                      : 'text-text-muted hover:text-text-secondary hover:bg-bg-elevated',
                  ].join(' ')}
                >
                  受益人（Beneficiary）
                </button>
              </div>

              {/* Owner Guide */}
              {activeTab === 'owner' && (
                <div className="animate-[fadeUp_0.2s_ease]">
                  <div className="flex flex-col">
                    {[
                      { num: '01', title: '连接钱包', desc: '进入金库大厅，点击右上角「连接钱包」，支持 MetaMask、WalletConnect 等主流钱包。确保切换到以太坊主网。' },
                      { num: '02', title: '创建金库', desc: '在金库大厅点击「创建金库」，系统将在链上部署一个与你钱包绑定的专属合约。每个地址只能创建一个金库。' },
                      { num: '03', title: '添加继承条目', desc: '进入金库页面，点击「添加条目」，填写受益人地址、资产类型、金额与截止时间。每个条目独立配置，可随时修改金额或取消。' },
                      { num: '04', title: '在截止前续期', desc: '收到提醒后，进入金库页面点击对应条目的「续期」按钮，将截止时间延长至未来。建议设置日历提醒，以免遗忘。', note: '⚠ 若截止时间到达且未续期，受益人将可领取该条目资产' },
                    ].map((step, i) => (
                      <div key={step.num} className={`flex gap-4 py-5 ${i > 0 ? 'border-t border-border' : ''}`}>
                        <div className="w-8 h-8 flex-shrink-0 mt-[2px] flex items-center justify-center bg-bg-inset border border-border-bright rounded-[5px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]">
                          <span className="font-mono text-[11px] text-text-muted">{step.num}</span>
                        </div>
                        <div>
                          <div className="text-[14px] font-semibold text-text-primary mb-[5px]">{step.title}</div>
                          <div className="text-[13px] text-text-secondary leading-[1.65]">{step.desc}</div>
                          {step.note && (
                            <div className="mt-2 px-3 py-2 bg-bg-inset border border-border rounded-[5px] text-[12px] text-text-muted font-mono shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]">
                              {step.note}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Beneficiary Guide */}
              {activeTab === 'beneficiary' && (
                <div className="animate-[fadeUp_0.2s_ease]">
                  <div className="flex flex-col">
                    {[
                      { num: '01', title: '连接钱包', desc: '进入金库大厅，点击右上角「连接钱包」，支持 MetaMask、WalletConnect 等主流钱包。确保切换到以太坊主网。' },
                      { num: '02', title: '查看金库列表', desc: '在连接钱包后，页面会出现该钱包作为受益人的各个金库。选择某个金库可进入金库详情页。' },
                      { num: '03', title: '确认继承安排', desc: '在金库详情页，找到属于你的条目，确认资产类型、金额与截止时间。这些信息链上公开，任何人可查看。' },
                      { num: '04', title: '到期后领取', desc: '截止时间到达后，确保钱包已连接，点击对应条目的「Claim 领取」按钮，资产将直接转入你的钱包。'},
                    ].map((step, i) => (
                      <div key={step.num} className={`flex gap-4 py-5 ${i > 0 ? 'border-t border-border' : ''}`}>
                        <div className="w-8 h-8 flex-shrink-0 mt-[2px] flex items-center justify-center bg-bg-inset border border-border-bright rounded-[5px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]">
                          <span className="font-mono text-[11px] text-text-muted">{step.num}</span>
                        </div>
                        <div>
                          <div className="text-[14px] font-semibold text-text-primary mb-[5px]">{step.title}</div>
                          <div className="text-[13px] text-text-secondary leading-[1.65]">{step.desc}</div>
                          {/* {step.note && (
                            <div className="mt-2 px-3 py-2 bg-bg-inset border border-border rounded-[5px] text-[12px] text-text-muted font-mono shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]">
                              {step.note}
                            </div>
                          )} */}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* BEST PRACTICES */}
            <section ref={bestPracticesRef} id="best-practices" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">最佳实践</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                继承安排的四种情况
              </h2>
              <p className="text-[15px] text-text-secondary leading-[1.8] max-w-[660px] mb-8">
                在安排资产继承时，有两个关键因素决定了最合适的操作路径：<strong className="text-text-primary font-medium">受益人是否拥有固定的链上地址</strong>，以及<strong className="text-text-primary font-medium">持有者是否需要对受益人保密</strong>。根据这两个因素的组合，共有以下四种情况。
              </p>

              <div className="flex flex-col gap-3 mb-10">

                {/* 情况一 */}
                <div className={`relative bg-bg-card border rounded-[12px] overflow-hidden transition-all duration-200 ${openPractice === 1 ? 'border-success/40 shadow-[0_0_0_1px_rgba(var(--success-rgb),0.15),0_4px_16px_rgba(0,0,0,0.3)]' : 'border-border hover:border-border-bright'}`}>
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-success rounded-l-[12px]" />
                  <div 
                    className="pl-5 pr-5 py-4 cursor-pointer flex items-center justify-between"
                    onClick={() => setOpenPractice(openPractice === 1 ? null : 1)}
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-display text-[16px] tracking-[-0.4px] text-text-primary">情况一：受益人有地址，无需保密</h3>
                      <span className="font-mono text-[10px] px-[8px] py-[2px] rounded-full bg-success/10 border border-success/30 text-success">理想情况</span>
                    </div>
                    <span className={`text-text-muted text-[13px] transition-transform duration-200 flex-shrink-0 ml-3 ${openPractice === 1 ? 'rotate-180' : ''}`}>▾</span>
                  </div>
                  <div 
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: openPractice === 1 ? '500px' : '0', opacity: openPractice === 1 ? 1 : 0 }}
                  >
                    <div className="pl-5 pr-5 pb-5 pt-0 border-t border-border/50">
                      <p className="text-[13px] text-text-secondary leading-[1.8] mt-4 mb-3">最简单、最透明的安排方式，全程无需第三方介入。</p>
                      <ol className="flex flex-col gap-[8px]">
                        {[
                          '直接填入受益人的链上地址并设置截止时间。',
                          '提前告知受益人继承安排的存在、截止时间及操作方式。',
                          '若持有者发生意外导致未能续期，受益人在时间到达后自行领取即可。',
                        ].map((s, i) => (
                          <li key={i} className="flex gap-3 text-[13px] text-text-secondary leading-[1.7]">
                            <span className="font-mono text-[11px] text-success/70 flex-shrink-0 mt-[2px] w-5">0{i + 1}</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>

                {/* 情况二 */}
                <div className={`relative bg-bg-card border rounded-[12px] overflow-hidden transition-all duration-200 ${openPractice === 2 ? 'border-accent/40 shadow-[0_0_0_1px_rgba(var(--accent-rgb),0.12),0_4px_16px_rgba(0,0,0,0.3)]' : 'border-border hover:border-border-bright'}`}>
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent rounded-l-[12px]" />
                  <div 
                    className="pl-5 pr-5 py-4 cursor-pointer flex items-center justify-between"
                    onClick={() => setOpenPractice(openPractice === 2 ? null : 2)}
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-display text-[16px] tracking-[-0.4px] text-text-primary">情况二：受益人有地址，需要保密</h3>
                      <span className="font-mono text-[10px] px-[8px] py-[2px] rounded-full bg-accent/10 border border-accent/30 text-accent">官方协助</span>
                    </div>
                    <span className={`text-text-muted text-[13px] transition-transform duration-200 flex-shrink-0 ml-3 ${openPractice === 2 ? 'rotate-180' : ''}`}>▾</span>
                  </div>
                  <div 
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: openPractice === 2 ? '500px' : '0', opacity: openPractice === 2 ? 1 : 0 }}
                  >
                    <div className="pl-5 pr-5 pb-5 pt-0 border-t border-border/50">
                      <p className="text-[13px] text-text-secondary leading-[1.8] mt-4 mb-3">受益人拥有链上地址，但持有者希望在生前对其保密。官方平台可作为通知传达者参与其中。</p>
                      <ol className="flex flex-col gap-[8px]">
                        {[
                          '填入受益人的链上地址并设置截止时间，但不提前告知受益人。',
                          '持有者通过官方渠道（见下方）留下受益人的联系方式及说明。',
                          '若超过截止时间较长时间，官方将联系受益人，告知继承安排存在及领取方式。',
                          '受益人自行完成领取。',
                        ].map((s, i) => (
                          <li key={i} className="flex gap-3 text-[13px] text-text-secondary leading-[1.7]">
                            <span className="font-mono text-[11px] text-accent/70 flex-shrink-0 mt-[2px] w-5">0{i + 1}</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>

                {/* 情况三 */}
                <div className={`relative bg-bg-card border rounded-[12px] overflow-hidden transition-all duration-200 ${openPractice === 3 ? 'border-border-bright shadow-[0_4px_16px_rgba(0,0,0,0.3)]' : 'border-border hover:border-border-bright'}`}>
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-border-bright rounded-l-[12px]" />
                  <div 
                    className="pl-5 pr-5 py-4 cursor-pointer flex items-center justify-between"
                    onClick={() => setOpenPractice(openPractice === 3 ? null : 3)}
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-display text-[16px] tracking-[-0.4px] text-text-primary">情况三：受益人无地址，无需保密</h3>
                      <span className="font-mono text-[10px] px-[8px] py-[2px] rounded-full bg-bg-elevated border border-border-bright text-text-muted">需要准备</span>
                    </div>
                    <span className={`text-text-muted text-[13px] transition-transform duration-200 flex-shrink-0 ml-3 ${openPractice === 3 ? 'rotate-180' : ''}`}>▾</span>
                  </div>
                  <div 
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: openPractice === 3 ? '600px' : '0', opacity: openPractice === 3 ? 1 : 0 }}
                  >
                    <div className="pl-5 pr-5 pb-5 pt-0 border-t border-border/50">
                      <p className="text-[13px] text-text-secondary leading-[1.8] mt-4 mb-3">受益人不了解区块链，也没有链上地址。持有者需提前为其准备好钱包。</p>
                      <ol className="flex flex-col gap-[8px]">
                        {[
                          '提前为受益人创建一个新的区块链钱包，记录其地址与助记词。',
                          '对该钱包地址创建继承安排，将助记词交给受益人并告知领取方式。',
                          '若发生意外，受益人用助记词恢复钱包后即可完成领取。',
                        ].map((s, i) => (
                          <li key={i} className="flex gap-3 text-[13px] text-text-secondary leading-[1.7]">
                            <span className="font-mono text-[11px] text-text-muted/70 flex-shrink-0 mt-[2px] w-5">0{i + 1}</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="mt-4 flex gap-2 bg-warn/[0.06] border border-warn/20 rounded-[8px] px-4 py-3 text-[13px] text-text-muted">
                        <span className="flex-shrink-0">⚠️</span>
                        <span>建议助记词书写在纸上，存放于家庭保险柜等安全地点。</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 情况四 */}
                <div className={`relative bg-bg-card border rounded-[12px] overflow-hidden transition-all duration-200 ${openPractice === 4 ? 'border-accent/40 shadow-[0_0_0_1px_rgba(var(--accent-rgb),0.12),0_4px_16px_rgba(0,0,0,0.3)]' : 'border-border hover:border-border-bright'}`}>
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-accent/50 rounded-l-[12px]" />
                  <div 
                    className="pl-5 pr-5 py-4 cursor-pointer flex items-center justify-between"
                    onClick={() => setOpenPractice(openPractice === 4 ? null : 4)}
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-display text-[16px] tracking-[-0.4px] text-text-primary">情况四：受益人无地址，需要保密</h3>
                      <span className="font-mono text-[10px] px-[8px] py-[2px] rounded-full bg-accent/10 border border-accent/30 text-accent">官方协助</span>
                      <span className="font-mono text-[10px] px-[8px] py-[2px] rounded-full bg-bg-elevated border border-border-bright text-text-muted">较复杂</span>
                    </div>
                    <span className={`text-text-muted text-[13px] transition-transform duration-200 flex-shrink-0 ml-3 ${openPractice === 4 ? 'rotate-180' : ''}`}>▾</span>
                  </div>
                  <div 
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: openPractice === 4 ? '600px' : '0', opacity: openPractice === 4 ? 1 : 0 }}
                  >
                    <div className="pl-5 pr-5 pb-5 pt-0 border-t border-border/50">
                      <p className="text-[13px] text-text-secondary leading-[1.8] mt-4 mb-3">受益人既没有链上地址，持有者又希望在生前对其保密。</p>
                      <ol className="flex flex-col gap-[8px]">
                        {[
                          '提前为受益人创建一个新的区块链钱包，将助记词书写在纸上，存放于受益人日后能够找到的安全地点（如家庭保险柜）。',
                          '为该钱包地址创建继承安排，但不提前告知受益人。',
                          '通过官方渠道（见下方）留下受益人的联系方式、助记词存放位置的描述（不要暴露助记词本身），以及其它需要传达的信息。',
                          '若超过截止时间较长时间，官方将联系受益人，告知金库存在、助记词存放位置及领取方式。',
                          '受益人取出助记词、恢复钱包后完成领取。',
                        ].map((s, i) => (
                          <li key={i} className="flex gap-3 text-[13px] text-text-secondary leading-[1.7]">
                            <span className="font-mono text-[11px] text-accent/70 flex-shrink-0 mt-[2px] w-5">0{i + 1}</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>

              </div>

              {/* 官方协助说明 */}
              <div className="bg-transparent p-0">
                <h4 className="font-semibold text-[15px] text-text-primary mb-3">如何联系官方进行协助</h4>
                <p className="text-[14px] text-text-secondary leading-[1.8] mb-4">
                  若你的情况属于情况二或情况四，建议在完成金库设置后，通过以下渠道主动联系我们，留下受益人的联系方式、相关说明及金库地址。官方将在截止时间过后较长时间无人操作时，主动联系相关方进行提醒与协助。
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-1 mb-5 text-[14px]">
                  <a
                    href="https://twitter.com/deadswitch"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline underline-offset-4 transition-colors"
                  >
                    X（Twitter）@deadswitch ↗
                  </a>
                  <a
                    href="https://discord.gg/deadswitch"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline underline-offset-4 transition-colors"
                  >
                    Discord discord.gg/deadswitch ↗
                  </a>
                </div>
                <div className="flex gap-2 bg-bg-inset border border-border rounded-[8px] px-4 py-3 text-[13px] text-text-muted">
                  <span className="flex-shrink-0">🔒</span>
                  <span>官方仅承担联系与通知职责，不参与资产托管。资产始终由智能合约控制，官方无法访问或转移任何资产。</span>
                </div>
              </div>
            </section>

            {/* CONTRACTS */}
            <section ref={contractsRef} id="contracts" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">合约信息</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                链上合约地址
              </h2>
              <div className="text-[15px] text-text-secondary leading-[1.8] max-w-[660px]">
                <p className="mb-[16px]">
                  所有合约均开源，部署后不可升级。
                </p>
              </div>

              <table className="w-full border-collapse border border-border rounded-[10px] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.35)] mt-6">
                <thead>
                  <tr className="bg-bg-inset">
                    <th className="text-left p-3 text-[10px] uppercase tracking-[1px] text-text-muted font-medium border-b border-border">合约名称</th>
                    <th className="text-left p-3 text-[10px] uppercase tracking-[1px] text-text-muted font-medium border-b border-border">地址</th>
                    <th className="text-left p-3 text-[10px] uppercase tracking-[1px] text-text-muted font-medium border-b border-border">版本</th>
                    <th className="text-left p-3 text-[10px] uppercase tracking-[1px] text-text-muted font-medium border-b border-border">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-bg-card hover:bg-bg-elevated transition-colors">
                    <td className="p-3 border-b border-border">
                      <div className="font-semibold text-text-primary text-[13px] mb-[3px]">VaultFactory</div>
                      <div className="text-[11px] text-text-muted">负责部署新金库合约</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <div className="font-mono text-[12px] text-text-secondary">{shortenAddress(FACTORY_ADDRESS)}</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <div className="font-mono text-[12px] text-text-secondary">v1.0.0</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <a
                        href={etherscanAddressUrl(FACTORY_ADDRESS, SEPOLIA_CHAIN_ID)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-[11px] text-accent px-[8px] py-[2px] rounded-full border border-accent/30 bg-accent/10 hover:bg-accent/20 transition-colors"
                      >
                        Etherscan ↗
                      </a>
                    </td>
                  </tr>
                  <tr className="bg-bg-card hover:bg-bg-elevated transition-colors">
                    <td className="p-3 border-b border-border">
                      <div className="font-semibold text-text-primary text-[13px] mb-[3px]">Vault 示例</div>
                      <div className="text-[11px] text-text-muted">金库合约，管理继承安排</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <div className="font-mono text-[12px] text-text-secondary">{shortenAddress("0x6f50ada29dcd233744b8959d77ffe396586520df")}</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <div className="font-mono text-[12px] text-text-secondary">v1.0.0</div>
                    </td>
                    <td className="p-3 border-b border-border">
                      <a
                        href="https://sepolia.etherscan.io/address/0x6f50ada29dcd233744b8959d77ffe396586520df"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-[11px] text-accent px-[8px] py-[2px] rounded-full border border-accent/30 bg-accent/10 hover:bg-accent/20 transition-colors"
                      >
                        Etherscan ↗
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* SECURITY */}
            <section ref={securityRef} id="security" className="reveal pb-14 mb-14 border-b border-border">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">安全与风险</span>
              {/* <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                审计报告与已知风险
              </h2> */}
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                已知风险
              </h2>

              {/* Audit Card */}
              {/* <div className="relative mt-6 bg-bg-card border border-border-bright rounded-[16px] p-6 flex items-center gap-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_4px_16px_rgba(0,0,0,0.35)] overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-success to-success/30" />
                <div className="w-[52px] h-[52px] flex-shrink-0 flex items-center justify-center bg-success/10 border border-success/30 rounded-[10px] text-[24px]">
                  🛡️
                </div>
                <div className="flex-1">
                  <div className="text-[15px] font-semibold text-text-primary mb-[4px]">安全审计 · Trail of Bits</div>
                  <div className="text-[12px] text-text-muted mb-[8px]">审计时间：2024-02-01 · 共发现 0 个高危、2 个低危漏洞（已修复）</div>
                  <div className="inline-flex items-center gap-[5px] text-[11px] px-[9px] py-[3px] rounded-full bg-success/10 border border-success/30 text-success">
                    <span>●</span> 审计通过
                  </div>
                </div>
                <a
                  href="#"
                  className="flex-shrink-0 px-[18px] py-[8px] text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-accent hover:text-accent hover:bg-accent/10 transition-all"
                >
                  查看报告 ↗
                </a>
              </div> */}

              {/* Risk Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">
                {RISKS.map((risk) => (
                  <div key={risk.title} className="bg-bg-card border border-border rounded-[10px] p-[18px] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                    <img src={risk.icon} alt={risk.title} className="w-8 h-8 mb-[14px]" />
                    <div className="text-[13px] font-semibold text-text-primary mb-[6px]">{risk.title}</div>
                    <div className="text-[12px] text-text-muted leading-[1.65]">{risk.desc}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section ref={faqRef} id="faq" className="reveal">
              <span className="block text-[10px] uppercase tracking-[1.8px] text-accent mb-[10px]">FAQ</span>
              <h2 className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] tracking-[-1px] text-text-primary mb-[16px]">
                常见问题
              </h2>

              <div className="flex flex-col">
                {FAQS.map((faq, i) => (
                  <div
                    key={i}
                    className={`border-t border-border overflow-hidden ${i === FAQS.length - 1 ? 'border-b' : ''}`}
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                      className="w-full flex items-center justify-between py-4 text-left text-[14px] font-medium text-text-primary hover:text-accent transition-colors user-select-none"
                    >
                      <span>{faq.q}</span>
                      <span
                        className={[
                          'text-text-muted text-[16px] transition-transform duration-[250ms] flex-shrink-0 ml-4',
                          openFaq === i ? 'rotate-90' : '',
                        ].join(' ')}
                      >
                        ›
                      </span>
                    </button>
                    <div
                      className={[
                        'overflow-hidden transition-all duration-300 ease text-[14px] text-text-secondary leading-[1.75]',
                        openFaq === i ? 'max-h-[300px] pb-4' : 'max-h-0',
                      ].join(' ')}
                    >
                      {faq.a}
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  )
}
