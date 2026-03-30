import { useState } from 'react'
import { formatWeiCompact } from '@/lib/utils'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import Modal from '@/components/ui/Modal'
import type { Entry } from '@/types'

interface Props {
  open: boolean
  entry: Entry | null
  onClose: () => void
  onConfirm: () => Promise<void>
}

export default function CancelEntryModal({ open, entry, onClose, onConfirm }: Props) {
  const [submitting, setSubmitting] = useState(false)

  const { meta: tokenMeta } = useTokenInfo(entry?.token)
  const refundAmount = entry ? formatWeiCompact(entry.amount, tokenMeta.decimals) : '0'
  const refundUnit   = tokenMeta.symbol

  async function handleConfirm() {
    setSubmitting(true)
    try { await onConfirm(); onClose() }
    finally { setSubmitting(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="取消条目" variant="danger"
      footer={
        <>
          <button onClick={onClose} className="flex-1 px-4 py-2 text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-card hover:border-border-focus transition-all">返回</button>
          <button onClick={handleConfirm} disabled={submitting} className="flex-1 px-4 py-2 text-[13px] font-semibold text-white bg-danger border border-danger/60 rounded-[5px] hover:bg-danger/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            {submitting ? '处理中…' : '确认取消'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* 警告文案，无边框 */}
        <p className="text-[14px] text-text-secondary leading-[1.7]">
          此操作<span className="text-danger font-medium">不可撤销</span>，取消后该条目将永久终止，资产将退回你的钱包。
        </p>

        {/* 退回金额 */}
        <div className="bg-bg-inset border border-border rounded-[5px] px-[13px] py-[10px] flex items-center justify-between font-mono text-[13px]">
          <span className="text-text-muted">退回金额</span>
          <span className="text-success font-semibold">{refundAmount} {refundUnit}</span>
        </div>
      </div>
    </Modal>
  )
}