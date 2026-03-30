import { useEffect, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  // 'gold'（默认）用于普通操作弹窗，'danger' 用于取消条目确认弹窗
  variant?: 'gold' | 'danger'
  children: ReactNode
  // 底部操作区，与内容区视觉分离
  footer?: ReactNode
  maxWidth?: string
}

export default function Modal({
  open,
  onClose,
  title,
  variant = 'gold',
  children,
  footer,
  maxWidth = 'max-w-[480px]',
}: Props) {
  // ESC 关闭
  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  // 打开时禁止 body 滚动，同时补偿滚动条宽度避免页面抖动
  useEffect(() => {
    if (open) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      document.body.style.overflow    = 'hidden'
      document.body.style.paddingRight = `${scrollbarWidth}px`
    } else {
      document.body.style.overflow    = ''
      document.body.style.paddingRight = ''
    }
    return () => {
      document.body.style.overflow    = ''
      document.body.style.paddingRight = ''
    }
  }, [open])

  const topLineClass =
    variant === 'danger'
      ? 'bg-gradient-to-r from-transparent via-danger to-transparent'
      : 'bg-gradient-to-r from-transparent via-accent to-transparent'

  return (
    // 遮罩层
    <div
      className={[
        'fixed inset-0 z-[500] flex items-center justify-center',
        'bg-[rgba(14,13,12,0.78)] backdrop-blur-[6px]',
        'transition-opacity duration-200',
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
      // 点击遮罩关闭
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* 弹窗主体 */}
      <div
        className={[
          'relative w-full mx-5 my-5',
          maxWidth,
          'bg-bg-card border border-border-bright rounded-[24px]',
          'shadow-[0_24px_80px_rgba(0,0,0,0.7)]',
          'max-h-[92vh] overflow-y-auto',
          'transition-transform duration-[220ms]',
          open ? 'translate-y-0' : 'translate-y-[14px]',
        ].join(' ')}
      >
        {/* 顶部渐变线 */}
        <div className={['h-[1.5px] rounded-t-[24px]', topLineClass].join(' ')} />

        {/* 标题栏 */}
        <div className="flex items-center justify-between px-[26px] pt-[22px] pb-[18px] border-b border-border">
          <h2 className="font-display text-[20px] tracking-[-0.5px]">
            {title}
          </h2>
          <button
            onClick={onClose}
            className={[
              'w-7 h-7 flex items-center justify-center text-[13px]',
              'bg-bg-elevated border border-border-bright rounded-[5px]',
              'text-text-muted hover:text-text-primary hover:border-border-focus',
              'transition-all duration-[180ms]',
            ].join(' ')}
            aria-label="关闭"
          >
            ✕
          </button>
        </div>

        {/* 内容区 */}
        <div className="px-[26px] py-[24px]">
          {children}
        </div>

        {/* 底部操作区（可选） */}
        {footer && (
          <div className="flex gap-[10px] px-[26px] py-[18px] border-t border-border bg-bg-elevated rounded-b-[24px]">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}