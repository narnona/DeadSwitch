// src/components/layout/WrongNetworkBanner.tsx
import { useChainId, useSwitchChain } from 'wagmi'
import { useAccount } from 'wagmi'
import { SEPOLIA_CHAIN_ID } from '@/lib/contracts'

export default function WrongNetworkBanner() {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { switchChain, isPending } = useSwitchChain()

  // 未连接或链正确，不显示
  if (!isConnected || chainId === SEPOLIA_CHAIN_ID) return null

  return (
    <div className="fixed top-[62px] left-0 right-0 z-[190] flex items-center justify-between gap-4 px-6 py-3 bg-warn/90 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-[13px] font-medium text-bg-base">
        <span>⚠</span>
        <span>当前网络不受支持，请切换到 Sepolia 测试网</span>
      </div>
      <button
        onClick={() => switchChain({ chainId: SEPOLIA_CHAIN_ID })}
        disabled={isPending}
        className="px-4 py-1.5 text-[12px] font-semibold text-bg-base bg-bg-base/20 border border-bg-base/30 rounded-[5px] hover:bg-bg-base/30 disabled:opacity-50 transition-all flex-shrink-0"
      >
        {isPending ? '切换中…' : '切换到 Sepolia'}
      </button>
    </div>
  )
}