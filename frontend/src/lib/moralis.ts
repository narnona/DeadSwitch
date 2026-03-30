// Moralis chain 标识符映射
const CHAIN_MAP: Record<number, string> = {
    1:        'eth',
    11155111: 'eth sepolia',
  }
  
  interface MoralisNetWorthResponse {
    total_networth_usd: string
  }
  
  /**
   * 通过 Moralis net-worth 接口获取指定地址的资产总价值（USD）
   * 支持合约地址和 EOA 地址
   *
   * @param address  要查询的地址（金库合约地址）
   * @param chainId  当前链 ID，用于映射 Moralis chain 参数
   * @returns        格式化后的 USD 字符串（如 "$1,234.56"），失败时返回 "--"
   */
  export async function fetchNetWorth(
    address: string,
    chainId: number,
  ): Promise<string> {
    const apiKey = import.meta.env.VITE_MORALIS_API_KEY as string | undefined
    if (!apiKey) return '--'
  
    const chain = CHAIN_MAP[chainId]
    if (!chain) return '--'
  
    try {
      const url = new URL(
        `https://deep-index.moralis.io/api/v2.2/wallets/${address}/net-worth`
      )
      url.searchParams.set('chains', chain)
      url.searchParams.set('exclude_spam', 'true')
      url.searchParams.set('exclude_unverified_contracts', 'true')
  
      const res = await fetch(url.toString(), {
        headers: {
          accept: 'application/json',
          'X-API-Key': apiKey,
        },
      })
  
      if (!res.ok) return '--'
  
      const data: MoralisNetWorthResponse = await res.json()
      const total = parseFloat(data.total_networth_usd)
      if (isNaN(total)) return '--'
  
      return `$${total.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    } catch {
      return '--'
    }
  }