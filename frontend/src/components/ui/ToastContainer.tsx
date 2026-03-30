import { useToast } from './useToast'
import type { ToastStatus } from '@/types'

// 各状态的视觉配置
const STATUS_CONFIG: Record<
  ToastStatus,
  { borderClass: string; icon: string }
> = {
  pending:    { borderClass: 'border-l-warn',    icon: '⏳' },
  confirming: { borderClass: 'border-l-warn',    icon: '⛓' },
  success:    { borderClass: 'border-l-success', icon: '✓' },
  error:      { borderClass: 'border-l-danger',  icon: '✕' },
}

export default function ToastContainer() {
  const { toasts, dismiss } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-7 right-7 z-[9999] flex flex-col gap-2">
      {toasts.map((toast) => {
        const { borderClass, icon } = STATUS_CONFIG[toast.status]

        return (
          <div
            key={toast.id}
            className={[
              'flex items-center gap-3 min-w-[280px]',
              'bg-bg-card border border-border-bright rounded-[10px]',
              'px-4 py-3 border-l-[2.5px]',
              'shadow-[0_8px_32px_rgba(0,0,0,0.55)]',
              // 入场动画
              'animate-[fadeUp_0.22s_ease_both]',
              borderClass,
            ].join(' ')}
          >
            {/* 图标 */}
            <span className="text-[15px] flex-shrink-0">{icon}</span>

            {/* 文案 */}
            <div className="flex-1 min-w-0">
              <span className="block font-semibold text-[13px] text-text-primary mb-[2px]">
                {toast.title}
              </span>
              {toast.subtitle && (
                <span className="block text-[12px] font-mono text-text-muted truncate">
                  {toast.subtitle}
                </span>
              )}
            </div>

            {/* 关闭按钮 */}
            <button
              onClick={() => dismiss(toast.id)}
              className="text-text-muted hover:text-text-secondary text-[12px] flex-shrink-0 ml-1"
              aria-label="关闭"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
