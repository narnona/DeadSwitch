// 各链的合约地址配置
// 新增链时只需在此处添加对应 chainId 的地址

// ── 链 ID 常量 ──
export const SEPOLIA_CHAIN_ID = 11155111
export const MAINNET_CHAIN_ID = 1

// ── 工厂合约地址（供 Docs 页等直接引用）──
export const FACTORY_ADDRESS =
  (import.meta.env.VITE_VAULT_FACTORY_ADDRESS as `0x${string}`) ??
  '0x0000000000000000000000000000000000000000'

// ── 各链完整地址映射 ──
export const CONTRACT_ADDRESSES: Record<number, { vaultFactory: `0x${string}` }> = {
  [SEPOLIA_CHAIN_ID]: {
    vaultFactory: FACTORY_ADDRESS,
  },
  [MAINNET_CHAIN_ID]: {
    vaultFactory: '0x0000000000000000000000000000000000000000',
  },
}

export function getVaultFactoryAddress(chainId: number): `0x${string}` {
  const addr = CONTRACT_ADDRESSES[chainId]?.vaultFactory
  if (!addr) throw new Error(`[DeadSwitch] 不支持的链 ID: ${chainId}`)
  return addr
}