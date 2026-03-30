import { useState } from 'react'
import { formatUnits } from 'viem'
import { useAccount, useBalance, usePublicClient } from 'wagmi'
import { ETH_TOKEN_ADDRESS } from '@/types'
import { formatWeiCompact } from '@/lib/utils'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useERC20Approve } from '@/hooks/useERC20Approve'
import { useToast } from '@/components/ui/useToast'
import Modal from '@/components/ui/Modal'
import { estimateGasCostWeiForMax } from '@/components/ui/GasEstimateBar'
import type { Entry } from '@/types'

interface Props {
  open: boolean
  mode: 'increase' | 'decrease'
  entry: Entry | null
  onClose: () => void
  onConfirm: (amount: string) => Promise<void>
  vaultAddress: `0x${string}`
}

export default function AmountModal({ open, mode, entry, onClose, onConfirm, vaultAddress }: Props) {
  const { address }  = useAccount()
  const publicClient = usePublicClient()
  const toast        = useToast()
  const isIncrease   = mode === 'increase'

  const [amount, setAmount]           = useState('')
  const [submitting, setSubmitting]   = useState(false)
  const [error, setError]             = useState('')
  const [maxHint, setMaxHint]         = useState('')
  const [approveStep, setApproveStep] = useState<'idle' | 'approving' | 'approved'>('idle')

  // ── 代币信息（symbol + decimals）从链上读取 ──
  const { meta: tokenMeta } = useTokenInfo(entry?.token)
  const isEth     = entry?.token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()
  const unit      = tokenMeta.symbol
  const decimals  = tokenMeta.decimals
  const currentAmount = entry ? formatWeiCompact(entry.amount, decimals) : '0'

  // ── ERC-20 授权检查（仅增加金额 + 非 ETH）──
  const { needsApprove, allowanceFetching, approve } = useERC20Approve({
    tokenAddress:   isEth ? undefined : entry?.token as `0x${string}` | undefined,
    ownerAddress:   address,
    spenderAddress: vaultAddress,
    requiredAmount: amount || '0',
    decimals,
  })

  // ── 钱包余额（增加金额时显示）──
  const { data: balanceData } = useBalance({
    address,
    token: isEth ? undefined : entry?.token as `0x${string}` | undefined,
    query: { enabled: isIncrease && !!address && !!entry },
  })
  const balanceRaw       = balanceData ? parseFloat(formatUnits(balanceData.value, balanceData.decimals)) : null
  const balanceFormatted = balanceRaw !== null ? balanceRaw.toFixed(4) : null

  // ── 校验逻辑 ──
  const n = Number(amount)
  const amountTooLarge = isIncrease
    ? balanceRaw !== null && !!amount && !isNaN(n) && n > balanceRaw
    : !!amount && !isNaN(n) && n >= Number(currentAmount)

  // ── 操作后金额预览 ──
  const afterRaw = !amount || isNaN(n) || n <= 0
    ? null
    : isIncrease ? Number(currentAmount) + n : Number(currentAmount) - n
  const afterAmount = afterRaw === null
    ? null
    : afterRaw <= 0 && !isIncrease ? '--' : afterRaw.toFixed(6)

  // ── MAX 按钮：ETH 预留 Gas，ERC-20 直接填满 ──
  async function handleMax() {
    if (!isIncrease || !balanceData || balanceRaw === null) return
    if (isEth) {
      const account = address
      const gasWei = account && entry
        ? await estimateGasCostWeiForMax(publicClient, {
            intent: 'increaseAmount',
            vaultAddress,
            account,
            entryId: BigInt(entry.entryId),
            additionalAmountWei: BigInt(1),
            valueWei: BigInt(1),
          })
        : await estimateGasCostWeiForMax(publicClient)

      const maxWei = balanceData.value > gasWei ? balanceData.value - gasWei : BigInt(0)
      const unit = BigInt(10) ** BigInt(12)
      const flooredWei = (maxWei / unit) * unit
      setAmount(formatUnits(flooredWei, 18))
      const gasEth = parseFloat(formatUnits(gasWei, 18))
      const gasDisplay = gasEth > 0 && gasEth < 0.00001 ? '<0.00001' : `~${gasEth.toFixed(5)}`
      setMaxHint(`已为 Gas 预留 ${gasDisplay} ETH（按当前链上费率估算）`)
    } else {
      setAmount(balanceRaw.toFixed(6))
      setMaxHint('')
    }
  }

  function validate(): boolean {
    if (!amount || isNaN(n) || n <= 0) { setError('请输入有效金额'); return false }
    if (!isIncrease && n >= Number(currentAmount)) { setError('减少金额不可等于或超过当前金额'); return false }
    setError(''); return true
  }

  async function handleConfirm() {
    if (!validate()) return
    setSubmitting(true)
    try {
      if (isIncrease && needsApprove) {
        setApproveStep('approving')
        const approveTx = await approve(toast)
        if (!approveTx) { setApproveStep('idle'); return }
        setApproveStep('approved')
      }
      await onConfirm(amount)
      handleClose()
    } finally {
      setSubmitting(false)
      setApproveStep('idle')
    }
  }

  function handleClose() {
    setAmount(''); setError(''); setMaxHint('')
    setSubmitting(false); setApproveStep('idle')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isIncrease ? '增加金额' : '减少金额'}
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
            disabled={submitting || (isIncrease && allowanceFetching)}
            className="flex-1 px-4 py-2 text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] hover:bg-accent-bright disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isIncrease && allowanceFetching
              ? '检查授权中…'
              : approveStep === 'approving'
              ? '授权中… (1/2)'
              : approveStep === 'approved'
              ? '提交中… (2/2)'
              : isIncrease && needsApprove
              ? '授权并增加 → 签名'
              : submitting ? '确认中…' : '确认 → 签名'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">

        {/* 当前金额 */}
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
            当前金额
          </label>
          <div className="bg-bg-inset border border-border rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-secondary">
            {currentAmount} {unit}
          </div>
        </div>

        {/* 变动金额 */}
        <div>
          <div className="flex items-center justify-between mb-[7px]">
            <label className="font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted">
              {isIncrease ? '增加数量' : '减少数量'} *
            </label>
            {isIncrease && balanceFormatted !== null && (
              <span className="font-mono text-[11px] text-text-muted">
                钱包余额：{balanceFormatted} {unit}
              </span>
            )}
          </div>
          <div className={[
            'flex items-center bg-bg-inset border rounded-[5px] overflow-hidden transition-all',
            amountTooLarge
              ? 'border-danger'
              : 'border-border-bright focus-within:border-accent focus-within:shadow-[0_0_0_3px_rgba(200,169,110,0.10)]',
          ].join(' ')}>
            <input
              value={amount}
              onChange={e => { setAmount(e.target.value); setError(''); setMaxHint('') }}
              placeholder="0.0"
              type="number" min="0" step="any"
              style={{ MozAppearance: 'textfield' } as React.CSSProperties}
              className={[
                'flex-1 bg-transparent px-[13px] py-[10px] font-mono text-[13px]',
                'placeholder:text-text-muted outline-none',
                '[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                amountTooLarge ? 'text-danger' : 'text-text-primary',
              ].join(' ')}
            />
            {isIncrease && balanceFormatted !== null && (
              <button
                onClick={handleMax}
                className="px-3 font-mono text-[11px] text-accent hover:text-accent-bright border-l border-border transition-colors"
              >
                MAX
              </button>
            )}
            <span className="px-3 font-mono text-[12px] text-text-muted border-l border-border">
              {unit}
            </span>
          </div>
          {error   && <p className="mt-1 text-[12px] text-danger">{error}</p>}
          {maxHint && <p className="mt-1 text-[11px] text-text-muted">{maxHint}</p>}
        </div>

        {/* 操作后金额 */}
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
            操作后金额
          </label>
          <div className="bg-bg-inset border border-border rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-secondary">
            <span className={afterAmount === '--' ? 'text-danger' : ''}>
              {afterAmount === null ? '—' : afterAmount === '--' ? '--' : `${afterAmount} ${unit}`}
            </span>
          </div>
        </div>

      </div>
    </Modal>
  )
}
