// useToast.ts
import { createContext, useContext } from 'react'
import type { ToastMessage } from '@/types'
import { generateId, shortenTxHash } from '@/lib/utils'

export interface ToastContextValue {
  toasts: ToastMessage[]
  pushPending: (title?: string) => string
  updateConfirming: (id: string, txHash: string) => void
  updateSuccess: (id: string, title: string) => void
  updateError: (id: string, title?: string) => void
  dismiss: (id: string) => void
  add: (toast: ToastMessage) => void
  update: (id: string, patch: Partial<ToastMessage>) => void
  autoDismiss: (id: string, delay?: number) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function createToastHelpers(setToasts: (updater: (prev: ToastMessage[]) => ToastMessage[]) => void) {
  const add = (toast: ToastMessage) => setToasts(prev => [...prev, toast])
  const update = (id: string, patch: Partial<ToastMessage>) =>
    setToasts(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)))
  const dismiss = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))
  const autoDismiss = (id: string, delay = 3000) => { setTimeout(() => dismiss(id), delay) }

  const pushPending = (title = '交易发送中…') => {
    const id = generateId()
    add({ id, status: 'pending', title, subtitle: '等待钱包确认' })
    return id
  }

  const updateConfirming = (id: string, txHash: string) => {
    update(id, {
      status: 'confirming',
      title: '链上确认中…',
      subtitle: `Tx: ${shortenTxHash(txHash)}`,
    })
  }

  const updateSuccess = (id: string, title: string) => {
    update(id, { status: 'success', title, subtitle: undefined })
    autoDismiss(id)
  }

  const updateError = (id: string, title = '交易失败') => {
    update(id, { status: 'error', title, subtitle: undefined })
    autoDismiss(id)
  }

  return {
    add,
    update,
    dismiss,
    autoDismiss,
    pushPending,
    updateConfirming,
    updateSuccess,
    updateError,
  }
}
