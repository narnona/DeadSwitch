import { createClient, cacheExchange, fetchExchange } from 'urql'

const subgraphUrl = import.meta.env.VITE_SUBGRAPH_URL as string
const subgraphApiKey = import.meta.env.THEGRAPH_API_KEY as string | undefined

if (!subgraphUrl) {
  console.warn('[DeadSwitch] VITE_SUBGRAPH_URL 未配置，Graph 查询将无法工作')
}
if (!subgraphApiKey) {
  console.warn('[DeadSwitch] THEGRAPH_API_KEY 未配置，Graph 查询将返回 401')
}

export const graphClient = createClient({
  url: subgraphUrl ?? 'https://placeholder.invalid/graphql',
  exchanges: [cacheExchange, fetchExchange],
  // 强制使用 POST，The Graph 不支持 GET
  preferGetMethod: false,
  fetchOptions: () => ({
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(subgraphApiKey
        ? { Authorization: `Bearer ${subgraphApiKey}` }
        : {}),
    },
  }),
})