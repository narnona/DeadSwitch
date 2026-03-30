import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { mainnet, sepolia } from 'wagmi/chains'
import { http } from 'wagmi'

const walletConnectProjectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID as string

if (!walletConnectProjectId) {
  console.warn(
    '[DeadSwitch] VITE_WALLETCONNECT_PROJECT_ID 未配置, WalletConnect 将无法使用!',
  )
}

// wagmi config，同时也是 RainbowKit 所需的 config
export const wagmiConfig = getDefaultConfig({
  appName: 'DeadSwitch',
  projectId: walletConnectProjectId ?? 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  chains: [mainnet, sepolia],
  transports: {
    [sepolia.id]:  http('https://sepolia.infura.io/v3/39a03b08a20542b3a0df5e2daa6c7e92'),
    [mainnet.id]:  http('https://mainnet.infura.io/v3/39a03b08a20542b3a0df5e2daa6c7e92'),
  },
  ssr: false,
})
