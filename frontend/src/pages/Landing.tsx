import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Footer from '@/components/layout/Footer'

// icons
import iconDecentralized from '@/assets/icons/decentralized.png'
import iconControl       from '@/assets/icons/control.png'
import iconTransparent   from '@/assets/icons/transparent.png'
import iconMultiAsset    from '@/assets/icons/multi-asset.png'
import iconDeadline      from '@/assets/icons/deadline.png'
import iconOpensource    from '@/assets/icons/opensource.png'

// ── Scroll reveal hook ──
// 把 ref 绑定到一个元素 → 当这个元素进入视口（哪怕只有 10%）→ 给它加上 visible 类 → 通过 CSS 实现淡入/滑动等动画（在index.css定义）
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

const STEPS = [
  { num: '01', title: '创建专属金库', desc: '连接钱包，一键在链上创建金库。每个地址唯一对应一个金库，无需填写任何信息。' },
  { num: '02', title: '添加继承条目', desc: '为每位受益人创建条目，指定受益人地址、资产金额与截止时间。' },
  { num: '03', title: '到期前续期',   desc: '在截止时间到达前，Owner 可随时延长截止时间，资产不会被触发转移。' },
  { num: '04', title: '自动传承',     desc: '截止时间到达且未被续期，条目自动解锁，受益人可随时领取属于自己的资产。' },
]

const PREVIEW_ENTRIES = [
  { avatar: { text: 'A', bg: 'linear-gradient(135deg,#C8A96E,#E2C48A)' }, addr: '0x71bc…d4e1', amount: '2.5 ETH',    time: '203天后', timeClass: 'ok' },
  { avatar: { text: 'B', bg: 'linear-gradient(135deg,#6BAF85,#A8D4B8)' }, addr: '0xab22…f0c9', amount: '5,000 USDC', time: '383天后', timeClass: 'ok' },
  { avatar: { text: 'C', bg: 'linear-gradient(135deg,#C9943A,#E8B86D)' }, addr: '0x9d41…7a30', amount: '3,000 USDC', time: '28天后',  timeClass: 'warn' },
  { avatar: { text: 'D', bg: 'linear-gradient(135deg,#C96B5A,#E8A090)' }, addr: '0xfe39…c110', amount: '0.8 ETH',    time: '可领取',  timeClass: 'ready' },
]

const FEATURES = [
  { icon: iconDecentralized, title: '完全去中心化',   desc: '规则由以太坊智能合约强制执行，无后端、无管理员、无信任假设。代码即法律。' },
  { icon: iconControl,       title: '持有者全权掌控', desc: '随时增减资产、取消条目。触发前所有操作权归属 Owner，完全由你决定。' },
  { icon: iconTransparent,   title: '链上透明可查',   desc: '所有继承安排公开存储于链上，受益人可提前确认，无需盲目信任。' },
  { icon: iconMultiAsset,    title: '多资产支持',     desc: '支持 ETH、任意 ERC-20 代币。每个条目独立设置截止时间与资产金额。' },
  { icon: iconDeadline,      title: '灵活的截止时间',  desc: '每个条目独立设置截止时间，截止前随时可续期延长，并在到期前进行提醒。' },
  { icon: iconOpensource,    title: '经审计合约',     desc: '合约经独立安全审计，代码开源可验证，无升级代理，无后门。' },
]

// ─────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()
  const howRef   = useReveal()
  const diagRef  = useReveal()
  const featRef  = useReveal()
  const ctaRef   = useReveal()

  return (
    <div className="pt-[62px]">
      {/* ══════════════════════════════════════
          Hero
      ══════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center px-10 py-20 overflow-hidden">

        {/* 径向渐变光晕 */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: [
            'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(200,169,110,0.055) 0%, transparent 70%)',
            'radial-gradient(ellipse 40% 40% at 15% 75%, rgba(107,175,133,0.04) 0%, transparent 60%)',
            'radial-gradient(ellipse 35% 35% at 85% 20%, rgba(201,107,90,0.03) 0%, transparent 60%)',
          ].join(', '),
        }} />

        {/* 工程纸网格 */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: [
            'linear-gradient(to right,  rgba(60,56,48,0.45) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(60,56,48,0.45) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '52px 52px',
          maskImage: 'radial-gradient(ellipse 85% 85% at 50% 45%, black 10%, transparent 75%)',
        }} />

        {/* 四角 Bracket 装饰 */}
        <span className="absolute top-20 left-10   w-10 h-10 opacity-25 border-t border-l border-accent pointer-events-none" />
        <span className="absolute top-20 right-10  w-10 h-10 opacity-25 border-t border-r border-accent pointer-events-none" />
        <span className="absolute bottom-15 left-10  w-10 h-10 opacity-25 border-b border-l border-accent pointer-events-none" />
        <span className="absolute bottom-15 right-10 w-10 h-10 opacity-25 border-b border-r border-accent pointer-events-none" />

        <div className="relative z-10 max-w-[860px] text-center">

          {/* Eyebrow */}
          <div
            className="inline-flex items-center gap-[9px] mb-[30px] px-[14px] py-[5px] bg-bg-elevated border border-border-bright rounded-full text-[11px] font-medium tracking-[1.2px] uppercase text-text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_4px_rgba(0,0,0,0.4)]"
            style={{ animation: 'fadeUp 0.5s ease both' }}
          >
            <span
              className="w-[6px] h-[6px] rounded-full bg-success shadow-[0_0_6px_rgba(107,175,133,0.8)]"
              style={{ animation: 'pulseDot 2.5s ease-in-out infinite' }}
            />
            On-Chain Inheritance Protocol · Ethereum
          </div>

          {/* 主标题 */}
          <h1
            className="font-display text-text-primary mb-[6px]"
            style={{ fontSize: 'clamp(48px,7.5vw,90px)', lineHeight: 1.0, letterSpacing: '-2px', animation: 'fadeUp 0.5s 0.08s ease both' }}
          >
            资产继承，<em className="not-italic text-accent">不依赖</em>
          </h1>
          <span
            className="block font-display italic text-text-muted mb-[28px]"
            style={{ fontSize: 'clamp(26px,4vw,50px)', letterSpacing: '-1px', animation: 'fadeUp 0.5s 0.13s ease both' }}
          >
            任何第三方
          </span>

          {/* 副描述 */}
          <p
            className="text-[16px] font-light text-text-secondary max-w-[520px] mx-auto mb-10 leading-[1.75]"
            style={{ animation: 'fadeUp 0.5s 0.18s ease both' }}
          >
            DeadSwitch 是一个运行在以太坊上的链上继承协议。<br />
            为受益人设置截止时间，到期前可随时续期延长——若未续期，受益人将在截止后自动获得属于他们的资产。
          </p>

          {/* CTA 按钮组 */}
          <div
            className="flex items-center justify-center gap-3 mb-14"
            style={{ animation: 'fadeUp 0.5s 0.22s ease both' }}
          >
            <button
              onClick={() => navigate('/hall')}
              className="px-[30px] py-[13px] text-[15px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[10px] shadow-[0_0_24px_rgba(200,169,110,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-accent-bright hover:-translate-y-0.5 hover:shadow-[0_6px_28px_rgba(200,169,110,0.3)] transition-all duration-200"
            >
              Launch App →
            </button>
            <button
              onClick={() => navigate('/docs')}
              className="px-[22px] py-[12px] text-[15px] font-medium text-text-secondary border border-border-bright rounded-[10px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_4px_rgba(0,0,0,0.35)] hover:border-border-focus hover:text-text-primary transition-all duration-[180ms]"
            >
              查看文档
            </button>
          </div>

          {/* 统计条 */}
          {/* <div
            className="flex max-w-[540px] mx-auto border border-border rounded-[16px] overflow-hidden bg-bg-inset shadow-[inset_0_2px_8px_rgba(0,0,0,0.4),0_1px_0_rgba(255,255,255,0.03)]"
            style={{ animation: 'fadeUp 0.5s 0.3s ease both' }}
          >
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={['flex-1 py-[18px] px-5 text-center hover:bg-bg-elevated transition-colors duration-[180ms]', i < STATS.length - 1 ? 'border-r border-border' : ''].join(' ')}
              >
                <span className="block font-mono text-[20px] text-text-primary mb-1">{s.value}</span>
                <span className="text-[11px] uppercase tracking-[0.8px] text-text-muted">{s.label}</span>
              </div>
            ))}
          </div> */}

        </div>
      </section>

      <hr className="border-none border-t border-border" />

      {/* ══════════════════════════════════════
          How It Works
      ══════════════════════════════════════ */}
      <section className="bg-bg-surface border-t border-b border-border py-24 px-10">
        <div className="grid gap-[72px] items-start max-w-[1040px] mx-auto" style={{ gridTemplateColumns: '1fr 1fr' }}>

          {/* 左：步骤列表 */}
          <div ref={howRef} className="reveal">
            <span className="block text-[11px] uppercase tracking-[1.8px] text-accent mb-[14px]">机制说明</span>
            <h2
              className="font-display text-text-primary mb-[14px]"
              style={{ fontSize: 'clamp(28px,3.5vw,44px)', letterSpacing: '-1.5px', lineHeight: 1.1 }}
            >
              四步完成<br />链上传承安排
            </h2>
            <p className="text-[15px] text-text-secondary leading-[1.75]">
              核心逻辑简洁而强健——截止时间到达前，Owner 随时可以续期；一旦到期，受益人即可领取资产。
            </p>
            <div className="flex flex-col mt-9">
              {STEPS.map((step, i) => (
                <div
                  key={step.num}
                  className={['flex gap-[18px] py-[22px] border-t border-border group transition-all duration-[180ms]', i === STEPS.length - 1 ? 'border-b border-border' : ''].join(' ')}
                >
                  <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center bg-bg-inset border border-border-bright rounded-[5px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] group-hover:border-accent group-hover:shadow-[0_0_14px_rgba(200,169,110,0.22)] transition-all duration-[250ms]">
                    <span className="font-mono text-[12px] text-text-muted">{step.num}</span>
                  </div>
                  <div>
                    <div className="text-[15px] font-semibold text-text-primary mb-[5px]">{step.title}</div>
                    <div className="text-[13px] text-text-secondary leading-[1.65]">{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 右：示例预览卡片 */}
          <div ref={diagRef} className="reveal rv-d1 mt-[140px]">
            <div
              className="relative bg-bg-card border border-border-bright rounded-[16px] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.04)] overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 right-0 h-[1.5px]"
                style={{ background: 'linear-gradient(90deg, transparent 0%, var(--accent) 40%, var(--accent-bright) 60%, transparent 100%)' }}
              />
              <div className="text-[10px] uppercase tracking-[1.5px] text-text-muted mb-[18px]">金库示例预览</div>
              <div className="bg-bg-elevated border border-border-bright rounded-[10px] p-4">
                <div className="flex items-center justify-between mb-[14px]">
                  <span className="font-mono text-[12px] text-text-secondary">Vault · 0x3f8a…c291</span>
                  <span
                    className="text-[11px] px-[9px] py-[2px] rounded-full border"
                    style={{
                      color: 'var(--success)',
                      background: 'var(--success-dim)',
                      borderColor: 'rgba(107,175,133,0.25)'
                    }}
                  >
                    ● 活跃
                  </span>
                </div>
                {PREVIEW_ENTRIES.map((e, i) => (
                  <div
                    key={e.addr}
                    className={['flex items-center gap-[10px] py-[13px]', i < PREVIEW_ENTRIES.length - 1 ? 'border-b border-border' : ''].join(' ')}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                      style={{ background: e.avatar.bg, color: 'rgba(0,0,0,0.6)' }}
                    >
                      {e.avatar.text}
                    </div>
                    <span className="font-mono text-[11px] text-text-secondary flex-1">{e.addr}</span>
                    <span className="font-mono text-[11px] text-text-primary">{e.amount}</span>
                    <span className={[
                      'font-mono text-[10px] min-w-[60px] text-right',
                      e.timeClass === 'ok' ? 'text-success' : e.timeClass === 'warn' ? 'text-warn' : 'text-accent font-medium'
                    ].join(' ')}>
                      {e.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>

      <hr className="border-none border-t border-border" />

      {/* ══════════════════════════════════════
          Features
      ══════════════════════════════════════ */}
      <section className="py-24 px-10">
        <div className="max-w-[1040px] mx-auto">
          <div ref={featRef} className="reveal">
            <span className="block text-[11px] uppercase tracking-[1.8px] text-accent mb-[14px]">核心特性</span>
            <h2
              className="font-display text-text-primary mb-12"
              style={{ fontSize: 'clamp(28px,3.5vw,44px)', letterSpacing: '-1.5px', lineHeight: 1.1 }}
            >
              为何选择 DeadSwitch
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className="bg-bg-card border border-border rounded-[16px] p-[26px] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_2px_8px_rgba(0,0,0,0.3)] hover:border-border-bright hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-200"
                  style={{ transitionDelay: `${i * 0.06}s` }}
                >
                  <img src={f.icon} alt={f.title} className="w-8 h-8 mb-[14px]" />
                  <div className="text-[15px] font-semibold text-text-primary mb-2">{f.title}</div>
                  <div className="text-[13px] text-text-secondary leading-[1.65]">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA
      ══════════════════════════════════════ */}
      <section className="bg-bg-surface border-t border-border py-24 px-10">
        <div
          ref={ctaRef}
          className="relative max-w-[680px] mx-auto text-center bg-bg-card border border-border-bright rounded-[24px] px-[60px] py-[60px] shadow-[0_8px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden reveal"
        >
          <div
            className="absolute top-0 left-0 right-0 h-[1.5px]"
            style={{ background: 'linear-gradient(90deg, transparent 10%, var(--accent) 40%, var(--accent-bright) 60%, transparent 90%)' }}
          />
          <span className="block text-[11px] uppercase tracking-[1.8px] text-accent mb-[14px]">立即开始</span>
          <h2
            className="font-display text-text-primary mb-[14px]"
            style={{ fontSize: 'clamp(28px,3.5vw,44px)', letterSpacing: '-1.5px', lineHeight: 1.1 }}
          >
            为你的资产做好安排<br />只需五分钟
          </h2>
          <p className="text-[15px] text-text-secondary leading-[1.75] max-w-[440px] mx-auto">
            无需注册，无需 KYC，连接钱包即可创建属于你的金库。
          </p>
          <div className="flex gap-[10px] justify-center mt-8">
            <button
              onClick={() => navigate('/hall')}
              className="px-[30px] py-[13px] text-[15px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[10px] shadow-[0_0_24px_rgba(200,169,110,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-accent-bright hover:-translate-y-0.5 transition-all duration-200"
            >
              Launch App →
            </button>
            <button
              onClick={() => navigate('/docs')}
              className="px-[22px] py-[12px] text-[15px] font-medium text-text-secondary border border-border-bright rounded-[10px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-border-focus hover:text-text-primary transition-all duration-[180ms]"
            >
              查看文档
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          Footer
      ══════════════════════════════════════ */}
      <Footer />

    </div>
  )
}
