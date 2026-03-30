import { useMemo, useState, type ReactNode } from 'react'
import type { ToastMessage } from '@/types'
import { ToastContext, createToastHelpers } from './useToast'
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const helpers = useMemo(() => createToastHelpers(setToasts), [setToasts])
  return (
    <ToastContext.Provider value={{ toasts, ...helpers }}>
      {children}
    </ToastContext.Provider>
  )
}
