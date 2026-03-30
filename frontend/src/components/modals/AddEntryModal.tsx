import { useState } from 'react'
import { isAddress, formatUnits, parseEther } from 'viem'
import { useAccount, useBalance, usePublicClient } from 'wagmi'
import { useERC20Approve } from '@/hooks/useERC20Approve'
import { useToast } from '@/components/ui/useToast'
import Modal from '@/components/ui/Modal'
import { estimateGasCostWeiForMax } from '@/components/ui/GasEstimateBar'
import TokenSelectModal, { type TokenInfo } from './TokenSelectModal'
import type { AddEntryParams } from '@/hooks/useVaultActions'
import { ETH_TOKEN_ADDRESS } from '@/types'
import { PROTOCOL_ENTRY_FEE_ETH, PROTOCOL_FEE_START_INDEX, getFreeQuotaLeft, shouldChargeEntryFee } from '@/domain/vault/rules'

interface Props {
  open: boolean
  onClose: () => void
  onConfirm: (params: AddEntryParams) => Promise<void>
  currentEntryCount: number
  vaultAddress: `0x${string}`
}

const DEFAULT_TOKEN: TokenInfo = {
  address: ETH_TOKEN_ADDRESS as `0x${string}`,
  symbol: 'ETH', name: 'Ethereum', decimals: 18,
  logoUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  isNative: true,
}

export default function AddEntryModal({
  open, onClose, onConfirm, currentEntryCount, vaultAddress,
}: Props) {
  const { address }  = useAccount()
  const publicClient = usePublicClient()
  const toast        = useToast()

  const [beneficiary, setBeneficiary]         = useState('')
  const [token, setToken]                     = useState<TokenInfo>(DEFAULT_TOKEN)
  const [tokenSelectOpen, setTokenSelectOpen] = useState(false)
  const [amount, setAmount]                   = useState('')
  const [deadline, setDeadline]               = useState('')
  const [note, setNote]                       = useState('')
  const [submitting, setSubmitting]           = useState(false)
  const [errors, setErrors]                   = useState<Record<string, string>>({})
  const [maxHint, setMaxHint]                 = useState('')
  const [approveStep, setApproveStep]         = useState<'idle' | 'approving' | 'approved'>('idle')

  const isNative = token.isNative === true

  const { needsApprove, allowanceFetching, approve } = useERC20Approve({
    tokenAddress:   isNative ? undefined : token.address,
    ownerAddress:   address,
    spenderAddress: vaultAddress,
    requiredAmount: amount || '0',
    decimals:       token.decimals,
  })

  const { data: balanceData } = useBalance({
    address,
    token: isNative ? undefined : token.address,
    query: { enabled: !!address },
  })

  const balanceRaw       = balanceData ? parseFloat(formatUnits(balanceData.value, balanceData.decimals)) : null
  const balanceFormatted = balanceRaw !== null ? balanceRaw.toFixed(4) : null
  const amountExceedsBalance =
    balanceRaw !== null && !!amount && !isNaN(Number(amount)) && Number(amount) > balanceRaw
  const needsEntryFee = shouldChargeEntryFee(currentEntryCount, PROTOCOL_FEE_START_INDEX)

  // MAX 按钮：ETH 时用 estimateGasCostForMax 计算预留，ERC-20 直接填满
  async function handleMax() {
    if (!balanceData || balanceRaw === null) return
    if (isNative) {
      const account = address
      const feeWei = needsEntryFee ? parseEther(PROTOCOL_ENTRY_FEE_ETH) : BigInt(0)
      const amountWei = BigInt(1)
      const gasWei = account
        ? await estimateGasCostWeiForMax(publicClient, {
            intent: 'addEntry',
            vaultAddress,
            account,
            beneficiary: (isAddress(beneficiary) ? beneficiary : account) as `0x${string}`,
            token: token.address,
            amountWei,
            deadline: BigInt(Math.floor(Date.now() / 1000) + 3600),
            note: '',
            valueWei: amountWei + feeWei,
          })
        : await estimateGasCostWeiForMax(publicClient)

      const reservedWei = gasWei + feeWei
      const maxWei = balanceData.value > reservedWei ? balanceData.value - reservedWei : BigInt(0)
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
    const errs: Record<string, string> = {}
    if (!isAddress(beneficiary))
      errs.beneficiary = '请输入有效的以太坊地址'
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
      errs.amount = '请输入有效金额'
    if (!deadline)
      errs.deadline = '请选择截止时间'
    else if (new Date(deadline).getTime() <= Date.now())
      errs.deadline = '截止时间必须晚于当前时间'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleConfirm() {
    if (!validate()) return
    setSubmitting(true)
    try {
      if (needsApprove) {
        setApproveStep('approving')
        const approveTx = await approve(toast)
        if (!approveTx) { setApproveStep('idle'); return }
        setApproveStep('approved')
      }
      await onConfirm({
        beneficiary: beneficiary as `0x${string}`,
        token:       token.address,
        amount,
        deadline:    Math.floor(new Date(deadline).getTime() / 1000),
        note,
        decimals:    token.decimals,
      })
      handleClose()
    } finally {
      setSubmitting(false)
      setApproveStep('idle')
    }
  }

  function handleClose() {
    setBeneficiary(''); setAmount(''); setDeadline(''); setNote('')
    setToken(DEFAULT_TOKEN); setErrors({}); setSubmitting(false)
    setMaxHint(''); setApproveStep('idle')
    onClose()
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title="添加继承条目"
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
              disabled={submitting || allowanceFetching}
              className="flex-1 px-4 py-2 text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] hover:bg-accent-bright disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {allowanceFetching
                ? '检查授权中…'
                : approveStep === 'approving'
                ? '授权中… (1/2)'
                : approveStep === 'approved'
                ? '提交中… (2/2)'
                : needsApprove
                ? '授权并添加 → 签名'
                : submitting ? '确认中…' : '确认 → 签名'}
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-5">

          {/* 受益人 */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
              受益人地址 *
            </label>
            <input
              value={beneficiary}
              onChange={e => setBeneficiary(e.target.value)}
              placeholder="0x..."
              className="w-full bg-bg-inset border border-border-bright rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-primary placeholder:text-text-muted outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(200,169,110,0.10)] transition-all"
            />
            {errors.beneficiary && <p className="mt-1 text-[12px] text-danger">{errors.beneficiary}</p>}
          </div>

          {/* 资产类型：点击打开代币选择弹窗 */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
              资产类型 *
            </label>
            <button
              onClick={() => setTokenSelectOpen(true)}
              className="w-full flex items-center gap-3 bg-bg-inset border border-border-bright rounded-[5px] px-[13px] py-[10px] hover:border-accent transition-all text-left"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-bg-elevated border border-border flex items-center justify-center flex-shrink-0">
                {token.logoUrl ? (
                  <img src={token.logoUrl} alt={token.symbol} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-mono text-[9px] text-text-muted">{token.symbol.slice(0, 2)}</span>
                )}
              </div>
              <div className="flex-1">
                <span className="font-semibold text-[13px] text-text-primary">{token.name}</span>
                <span className="font-mono text-[11px] text-text-muted ml-2">{token.symbol}</span>
              </div>
              <span className="text-text-muted text-[12px]">▾</span>
            </button>
          </div>

          {/* 金额 + 余额 */}
          <div>
            <div className="flex items-center justify-between mb-[7px]">
              <label className="font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted">金额 *</label>
              {balanceFormatted !== null && (
                <span className="font-mono text-[11px] text-text-muted">余额：{balanceFormatted} {token.symbol}</span>
              )}
            </div>
            <div className={[
              'flex items-center bg-bg-inset border rounded-[5px] overflow-hidden transition-all',
              amountExceedsBalance
                ? 'border-danger'
                : 'border-border-bright focus-within:border-accent focus-within:shadow-[0_0_0_3px_rgba(200,169,110,0.10)]',
            ].join(' ')}>
              <input
                value={amount}
                onChange={e => { setAmount(e.target.value); setMaxHint('') }}
                placeholder="0.0"
                type="number" min="0" step="any"
                style={{ MozAppearance: 'textfield' } as React.CSSProperties}
                className={[
                  'flex-1 bg-transparent px-[13px] py-[10px] font-mono text-[13px]',
                  'placeholder:text-text-muted outline-none',
                  '[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                  amountExceedsBalance ? 'text-danger' : 'text-text-primary',
                ].join(' ')}
              />
              {balanceFormatted !== null && (
                <button
                  onClick={handleMax}
                  className="px-3 font-mono text-[11px] text-accent hover:text-accent-bright border-l border-border transition-colors"
                >
                  MAX
                </button>
              )}
              <span className="px-3 font-mono text-[12px] text-text-muted border-l border-border">
                {token.symbol}
              </span>
            </div>
            {errors.amount && <p className="mt-1 text-[12px] text-danger">{errors.amount}</p>}
            {maxHint && <p className="mt-1 text-[11px] text-text-muted">{maxHint}</p>}
          </div>

          {/* 截止时间 */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
              截止时间 *
            </label>
            <input
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              type="datetime-local"
              min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
              className="w-full bg-bg-inset border border-border-bright rounded-[5px] px-[13px] py-[10px] font-mono text-[13px] text-text-primary outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(200,169,110,0.10)] transition-all"
            />
            {errors.deadline && <p className="mt-1 text-[12px] text-danger">{errors.deadline}</p>}
          </div>

          {/* 备注 */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.9px] text-text-muted mb-[7px]">
              留言（可选）
            </label>
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="写下你想对受益人说的话"
              className="w-full bg-bg-inset border border-border-bright rounded-[5px] px-[13px] py-[10px] text-[13px] text-text-primary placeholder:text-text-muted outline-none focus:border-accent transition-all"
            />
          </div>

          {/* 协议费用提示与官方协助：同一行 */}
          <div className="flex justify-between items-center">
            <span className="font-mono text-[11px] text-text-muted">
              {needsEntryFee
                ? `ⓘ 协议费 ${PROTOCOL_ENTRY_FEE_ETH} ETH`
                : `免费额度剩余 ${getFreeQuotaLeft(currentEntryCount, PROTOCOL_FEE_START_INDEX)} 次`}
            </span>
            <a 
              href="/docs#best-practices" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[12px] text-text-muted hover:text-accent underline decoration-border-bright hover:decoration-accent transition-colors underline-offset-4"
            >
              需要官方协助？
            </a>
          </div>
        </div>
      </Modal>

      {/* 代币选择弹窗 */}
      <TokenSelectModal
        open={tokenSelectOpen}
        onClose={() => setTokenSelectOpen(false)}
        onSelect={t => { setToken(t); setAmount(''); setMaxHint('') }}
      />
    </>
  )
}
