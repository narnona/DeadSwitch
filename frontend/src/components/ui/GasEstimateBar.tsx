import { parseGwei, parseEther } from 'viem'
import type { PublicClient } from 'viem'
import VaultABI from '@/lib/abi/Vault.json'

type GasEstimateAction =
  | {
      intent: 'addEntry'
      vaultAddress: `0x${string}`
      account: `0x${string}`
      beneficiary: `0x${string}`
      token: `0x${string}`
      amountWei: bigint
      deadline: bigint
      note: string
      valueWei: bigint
    }
  | {
      intent: 'increaseAmount'
      vaultAddress: `0x${string}`
      account: `0x${string}`
      entryId: bigint
      additionalAmountWei: bigint
      valueWei: bigint
    }

export async function estimateGasCostWeiForMax(
  publicClient: PublicClient | undefined,
  action?: GasEstimateAction,
): Promise<bigint> {
  try {
    if (!publicClient) return parseEther('0.0003')
    const feeData  = await publicClient.estimateFeesPerGas()
    const gasPrice = feeData.maxFeePerGas ?? parseGwei('1')
    const fallbackGasLimit =
      action?.intent === 'addEntry'
        ? BigInt(250_000)
        : action?.intent === 'increaseAmount'
        ? BigInt(40_000)
        : BigInt(120_000)

    let gasLimit = fallbackGasLimit
    if (action) {
      try {
        if (action.intent === 'addEntry') {
          gasLimit = await publicClient.estimateContractGas({
            address: action.vaultAddress,
            abi: VaultABI,
            functionName: 'addEntry',
            args: [action.beneficiary, action.token, action.amountWei, action.deadline, action.note],
            account: action.account,
            value: action.valueWei,
          })
        } else if (action.intent === 'increaseAmount') {
          gasLimit = await publicClient.estimateContractGas({
            address: action.vaultAddress,
            abi: VaultABI,
            functionName: 'increaseAmount',
            args: [action.entryId, action.additionalAmountWei],
            account: action.account,
            value: action.valueWei,
          })
        }
      } catch {
        gasLimit = fallbackGasLimit
      }
    }

    return gasPrice * gasLimit * BigInt(220) / BigInt(100)
  } catch {
    return parseEther('0.0003')
  }
}

// export async function estimateGasCostForMax(
//   publicClient: PublicClient | undefined,
//   action?: GasEstimateAction,
// ): Promise<string> {
//   try {
//     const costWei = await estimateGasCostWeiForMax(publicClient, action)
//     return parseFloat(formatEther(costWei)).toFixed(6)
//   } catch {
//     return '0.0003'
//   }
// }

// ─────────────────────────────────────────
// GasEstimateBar 组件（默认导出）
// 只展示协议费用信息，gas 费由钱包插件展示
// ─────────────────────────────────────────
// interface Props {
//   protocolFee?:   string   // 协议费 ETH 数量，undefined 表示本次免费
//   freeQuotaLeft?: number   // 免费额度剩余条数
//   className?:     string
// }

// export default function GasEstimateBar({ protocolFee, freeQuotaLeft, className = '' }: Props) {
//   // 免费且有剩余额度
//   if (!protocolFee && freeQuotaLeft !== undefined && freeQuotaLeft > 0) {
//     return (
//       <div className={[
//         'flex items-center gap-2 mt-5',
//         'bg-success/[0.05] border border-success/[0.15] rounded-[5px]',
//         'px-[14px] py-[11px] font-mono text-[12px] text-text-muted',
//         className,
//       ].join(' ')}>
//         <span className="flex-shrink-0 text-success">✓</span>
//         <span>
//           当前处于免费额度，还可免费添加{' '}
//           <span className="text-success">{freeQuotaLeft}</span> 个条目
//         </span>
//       </div>
//     )
//   }

//   // 需要支付协议费
//   if (protocolFee) {
//     return (
//       <div className={[
//         'flex items-center gap-2 mt-5',
//         'bg-accent/[0.05] border border-accent/[0.15] rounded-[5px]',
//         'px-[14px] py-[11px] font-mono text-[12px] text-text-muted',
//         className,
//       ].join(' ')}>
//         <span className="flex-shrink-0">💎</span>
//         <span>
//           本次需支付协议费{' '}
//           <span className="text-accent">{protocolFee} ETH</span>
//         </span>
//       </div>
//     )
//   }

//   return null
// }
