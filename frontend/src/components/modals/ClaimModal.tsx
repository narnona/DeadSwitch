import { useState } from 'react'
import { useChainId } from 'wagmi'
import { ETH_TOKEN_ADDRESS } from '@/types'
import { formatWeiCompact, shortenAddress, etherscanAddressUrl } from '@/lib/utils'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import Modal from '@/components/ui/Modal'
import type { Entry } from '@/types'

interface Props {
  open: boolean
  entry: Entry | null
  onClose: () => void
  onConfirm: () => Promise<void>
}

export default function ClaimModal({ open, entry, onClose, onConfirm }: Props) {
  const [submitting, setSubmitting] = useState(false)

  const chainId             = useChainId()
  const { meta: tokenMeta } = useTokenInfo(entry?.token)
  const isNative = entry?.token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()
  const amount   = entry ? formatWeiCompact(entry.amount, tokenMeta.decimals) : '—'
  const unit     = tokenMeta.symbol

  // 标题：来自 [owner地址缩略] 的安排
  const ownerShort = entry ? shortenAddress(entry.vault.owner) : '—'
  const title      = `来自 ${ownerShort} 的安排`

  async function handleConfirm() {
    setSubmitting(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-card hover:border-border-focus transition-all"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 px-4 py-2 text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] hover:bg-accent-bright disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? '领取中…' : '确认领取 → 签名'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">

        {/* 说明文字 */}
        <p className="text-[13px] text-text-secondary leading-[1.7]">
          以下资产将转入你的钱包，请确认信息无误后签名。
        </p>

        {/* 信息列表 */}
        <div className="bg-bg-inset border border-border rounded-[8px] divide-y divide-border">

          {/* 发起人 */}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.8px] text-text-muted">发起人</span>
            <span className="font-mono text-[12px] text-text-secondary">
              {entry ? shortenAddress(entry.vault.owner) : '—'}
            </span>
          </div>

          {/* 资产金额 */}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.8px] text-text-muted">资产金额</span>
            <span className="font-mono text-[13px] text-success font-semibold">
              {amount}{' '}
              {isNative ? (
                <span>{unit}</span>
              ) : (
                <a
                  href={entry ? etherscanAddressUrl(entry.token, chainId) : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {unit}
                </a>
              )}
            </span>
          </div>

          {/* 留言（有才显示） */}
          {entry?.note && (
            <div className="flex items-start justify-between px-4 py-3 gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.8px] text-text-muted flex-shrink-0">留言</span>
              <span className="text-[13px] text-text-secondary text-right break-all">
                {entry.note}
              </span>
            </div>
          )}
        </div>

        {/* 右下角温情小字 */}
        <p className="text-right text-[11px] text-text-muted leading-[1.6] italic">
          他/她为你留下了这份安排，愿你一切安好
        </p>

      </div>
    </Modal>
  )
}