import { useState } from 'react'
import { formatTimestamp } from '@/lib/utils'
import Modal from '@/components/ui/Modal'
import type { Entry } from '@/types'

interface Props {
  open: boolean
  entry: Entry | null
  onClose: () => void
  onConfirm: (newDeadline: number) => Promise<void>
}

export default function RenewModal({ open, entry, onClose, onConfirm }: Props) {
  const [newDeadline, setNewDeadline] = useState('')
  const [submitting, setSubmitting]   = useState(false)
  const [error, setError]             = useState('')

  // 当前截止时间（作为新截止时间的最小值）
  const currentDeadlineTs = entry ? Number(entry.deadline) * 1000 : Date.now()
  // datetime-local 的 min 值格式：YYYY-MM-DDTHH:mm
  const minDatetime = new Date(currentDeadlineTs + 60 * 1000)
    .toISOString()
    .slice(0, 16)

  function validate(): boolean {
    if (!newDeadline) {
      setError('请选择新的截止时间')
      return false
    }
    if (new Date(newDeadline).getTime() <= currentDeadlineTs) {
      setError('新截止时间必须晚于当前截止时间')
      return false
    }
    setError('')
    return true
  }

  async function handleConfirm() {
    if (!validate()) return
    setSubmitting(true)
    try {
      await onConfirm(Math.floor(new Date(newDeadline).getTime() / 1000))
      handleClose()
    } finally {
      setSubmitting(false)
    }
  }

  function handleClose() {
    setNewDeadline('')
    setError('')
    setSubmitting(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="续期"
      footer={
        <>
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-card hover:border-border-focus transition-all"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 px-4 py-2 text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] hover:bg-accent-bright disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? '确认中…' : '确认续期 → 签名'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">

        {/* 当前截止时间（只读展示） */}
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
            当前截止时间
          </label>
          <div className="bg-bg-inset border border-border rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-secondary">
            {entry ? formatTimestamp(entry.deadline) : '—'}
          </div>
        </div>

        {/* 新截止时间选择 */}
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
            新截止时间 *
          </label>
          <input
            type="datetime-local"
            value={newDeadline}
            min={minDatetime}
            onChange={e => { setNewDeadline(e.target.value); setError('') }}
            className="w-full bg-bg-inset border border-border-bright rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-primary outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(200,169,110,0.10)] transition-all"
          />
          {error && <p className="mt-1 text-[12px] text-danger">{error}</p>}
        </div>

      </div>
    </Modal>
  )
}