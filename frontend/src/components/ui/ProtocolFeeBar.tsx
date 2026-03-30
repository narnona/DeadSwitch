// // 只显示协议费用信息，不显示 Gas（Gas 在钱包插件中已有显示）
// interface Props {
//     // 当前已添加的条目数（0-based，即将添加第 currentCount+1 条）
//     currentEntryCount: number
//     // 免费额度上限（feeStartIndex，0 表示永不收费）
//     feeStartIndex?: number
//     // 单次条目费用（ETH 字符串）
//     entryFeeEth?: string
//   }
  
//   export default function ProtocolFeeBar({
//     currentEntryCount,
//     feeStartIndex = 1,
//     entryFeeEth = '0.0001',
//   }: Props) {
//     // 永不收费
//     if (feeStartIndex === 0) return null
  
//     const nextEntryIndex = currentEntryCount + 1  // 即将添加的是第几条（1-based）
//     const isFree         = nextEntryIndex < feeStartIndex
//     const freeRemaining  = feeStartIndex - nextEntryIndex  // 还能免费添加几条
  
//     return (
//       <div className="flex items-center gap-2 mt-1 bg-accent/[0.05] border border-accent/[0.15] rounded-[5px] px-[14px] py-[10px] font-mono text-[12px] text-text-muted">
//         <span className="flex-shrink-0">💡</span>
//         {isFree ? (
//           <span>
//             当前处于免费额度，还可免费添加{' '}
//             <span className="text-accent font-medium">{freeRemaining}</span>{' '}
//             条条目
//           </span>
//         ) : (
//           <span>
//             本次添加需支付协议费{' '}
//             <span className="text-accent font-medium">{entryFeeEth} ETH</span>
//           </span>
//         )}
//       </div>
//     )
//   }