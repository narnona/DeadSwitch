import CopyableAddress from '@/components/vault/CopyableAddress'
import { etherscanAddressUrl, formatTimestamp, shortenAddress } from '@/lib/utils'

export default function VaultHeader({
  vaultAddress,
  ownerAddress,
  createdAt,
  chainId,
  roleLabel,
  roleClassName,
  onBack,
}: {
  vaultAddress: string
  ownerAddress: string
  createdAt: string
  chainId: number
  roleLabel: string
  roleClassName: string
  onBack: () => void
}) {
  return (
    <>
      {/* 面包屑导航栏 */}
      <div className="flex items-center gap-[10px] mb-6">
        <button
          onClick={onBack}
          className="px-[10px] py-1 text-[12px] text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated hover:border-border-focus hover:text-text-primary transition-all duration-[180ms]"
        >
          ← 金库大厅
        </button>
        <span className="font-mono text-[11px] text-text-muted">
          / Vault #{shortenAddress(vaultAddress)}
        </span>
      </div>

      <div className="mb-7">
        <div className="flex items-start justify-between gap-5 flex-wrap mb-[6px]">
          <div>
            <div className="font-display text-[26px] tracking-[-0.8px] flex items-center gap-3 flex-wrap mb-[6px]">
              Vault #<CopyableAddress address={vaultAddress} />
              <span className={`font-mono text-[10px] px-[9px] py-[2px] rounded-full border ${roleClassName}`}>
                {roleLabel}
              </span>
            </div>
            <div className="flex gap-[22px] flex-wrap">
              <div className="flex items-center gap-[6px] text-[11px] text-text-muted">
                <span>⊙</span>
                <CopyableAddress address={ownerAddress} />
              </div>
              <div className="flex items-center gap-[6px] font-mono text-[11px] text-text-muted">
                <span>📅</span>
                <span>创建于 {formatTimestamp(createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={etherscanAddressUrl(vaultAddress, chainId)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-[7px] text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-border-focus hover:text-text-primary transition-all"
            >
              在 Etherscan 查看 ↗
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
