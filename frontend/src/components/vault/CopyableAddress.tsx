import { useState } from 'react'
import { copyToClipboard, shortenAddress } from '@/lib/utils'

export default function CopyableAddress({ address, shorten = true }: { address: string; shorten?: boolean }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await copyToClipboard(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-mono text-[13px]">{shorten ? shortenAddress(address) : address}</span>
      <button
        onClick={handleCopy}
        className="text-text-muted hover:text-accent transition-colors text-[11px] flex-shrink-0"
        title={copied ? '已复制' : '复制地址'}
      >
        {copied ? (
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 8L6.5 11.5L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2H3.5A1.5 1.5 0 0 0 2 3.5V9.5A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        )}
      </button>
    </span>
  )
}
