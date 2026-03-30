import { useReadContract, useWriteContract, useConfig } from 'wagmi'
import { parseUnits, maxUint256 } from 'viem'
import { waitForTransactionReceipt } from '@wagmi/core'
import { ETH_TOKEN_ADDRESS } from '@/types'

const ERC20_ABI = [
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner',   type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ type: 'uint256' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint8' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount',  type: 'uint256' },
    ],
    outputs: [{ type: 'bool' }],
  },
] as const

interface UseERC20ApproveParams {
  tokenAddress:   `0x${string}` | undefined
  ownerAddress:   `0x${string}` | undefined
  spenderAddress: `0x${string}` | undefined
  requiredAmount: string
  decimals?:      number
}

export function useERC20Approve({
  tokenAddress,
  ownerAddress,
  spenderAddress,
  requiredAmount,
  decimals: decimalsProp,
}: UseERC20ApproveParams) {
  const config = useConfig()
  const { writeContractAsync } = useWriteContract()

  const isNative = !tokenAddress ||
    tokenAddress.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()

  const enabled = !isNative && !!tokenAddress && !!ownerAddress && !!spenderAddress

  const { data: decimalsOnChain, isFetching: decimalsFetching } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'decimals',
    query: { enabled: enabled && decimalsProp === undefined },
  })

  const decimals = decimalsProp ?? (decimalsOnChain as number | undefined) ?? 18

  const {
    data: allowance,
    isFetching: allowanceFetching,
    refetch: refetchAllowance,
  } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: ownerAddress && spenderAddress ? [ownerAddress, spenderAddress] : undefined,
    query: { enabled },
  })

  let needsApprove = false
  if (!isNative && allowance !== undefined && requiredAmount) {
    try {
      const required = parseUnits(requiredAmount, decimals)
      needsApprove = (allowance as bigint) < required
    } catch {
      needsApprove = false
    }
  }

  // Toast 回调类型（与 useToast 接口一致）
  interface ToastCallbacks {
    pushPending:      (title?: string) => string
    updateConfirming: (id: string, txHash: string) => void
    updateSuccess:    (id: string, title: string) => void
    updateError:      (id: string, title?: string) => void
  }

  async function approve(toast?: ToastCallbacks): Promise<`0x${string}` | null> {
    if (!tokenAddress || !spenderAddress) return null
    const toastId = toast?.pushPending('授权代币中…')
    try {
      const txHash = await writeContractAsync({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [spenderAddress, maxUint256],
      })
      if (toastId) toast?.updateConfirming(toastId, txHash)
      await waitForTransactionReceipt(config, { hash: txHash })
      if (toastId) toast?.updateSuccess(toastId, '代币授权成功')
      await refetchAllowance()
      return txHash
    } catch (err) {
      if (toastId) toast?.updateError(toastId, '授权失败，请重试')
      console.error('[useERC20Approve] approve failed:', err)
      return null
    }
  }

  return {
    needsApprove,
    allowanceFetching: allowanceFetching || decimalsFetching,
    approve,
  }
}