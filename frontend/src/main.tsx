import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider as UrqlProvider } from 'urql'

import { wagmiConfig } from '@/lib/wagmi'
import { graphClient } from '@/lib/graphql/client'
import App from './App'

import '@rainbow-me/rainbowkit/styles.css'
import './index.css'

// RainbowKit / wagmi 内部依赖 TanStack Query
const queryClient = new QueryClient()

// RainbowKit 自定义主题，贴合 DeadSwitch 设计语言
const rainbowTheme = darkTheme({
  accentColor: '#C8A96E',          // --accent
  accentColorForeground: '#1A1610',
  borderRadius: 'small',
  fontStack: 'system',
  overlayBlur: 'small',
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 1. wagmi：链上读写能力 */}
    <WagmiProvider config={wagmiConfig}>
      {/* 2. TanStack Query：wagmi / RainbowKit 内部缓存层 */}
      <QueryClientProvider client={queryClient}>
        {/* 3. RainbowKit：钱包连接 UI */}
        <RainbowKitProvider theme={rainbowTheme}>
          {/* 4. urql：The Graph 查询客户端 */}
          <UrqlProvider value={graphClient}>
            <App />
          </UrqlProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>
)