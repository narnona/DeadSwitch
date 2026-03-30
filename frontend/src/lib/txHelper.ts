import { waitForTransactionReceipt } from '@wagmi/core'
import type { Config } from 'wagmi'

export interface TxCallbacks {
  onPending?:    (id: string) => void   // 交易发出，等待钱包签名
  onConfirming?: (id: string, txHash: string) => void  // 已签名，链上确认中
  onSuccess?:    (id: string, txHash: string) => void  // 确认成功
  onError?:      (id: string, err: unknown) => void    // 失败
}

/**
 * 执行链上交易，全程处理 Toast 三段式流程
 *
 * @param writeFn   实际发送交易的函数，返回 txHash
 * @param toastId   由 pushPending() 返回的 toast id
 * @param callbacks Toast 回调（通常传入 useToast 的方法）
 * @param config    wagmi config（用于 waitForTransactionReceipt）
 */
export async function executeTx(
  writeFn: () => Promise<`0x${string}`>,
  toastId: string,
  callbacks: TxCallbacks,
  config: Config,
): Promise<`0x${string}` | null> {
  try {
    // 1. 发送交易（等待钱包签名）
    callbacks.onPending?.(toastId)
    const txHash = await writeFn()

    // 2. 链上确认中
    callbacks.onConfirming?.(toastId, txHash)
    await waitForTransactionReceipt(config, { hash: txHash })

    // 3. 成功
    callbacks.onSuccess?.(toastId, txHash)
    return txHash
  } catch (err) {
    callbacks.onError?.(toastId, err)
    return null
  }
}