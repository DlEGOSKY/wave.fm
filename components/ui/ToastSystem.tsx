// === components/ui/ToastSystem.tsx ===
// Sistema de toasts ligero — feedback visual para acciones del usuario.
// Los toasts aparecen en la esquina inferior derecha, duran 2s y desaparecen solos.

'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Toast {
  id: number
  message: string
  icon?: 'heart' | 'volume' | 'shuffle' | 'repeat' | 'next' | 'prev' | 'wave'
}

interface ToastContextValue {
  showToast: (message: string, icon?: Toast['icon']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let toastId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, icon?: Toast['icon']) => {
    const id = ++toastId
    setToasts(prev => [...prev.slice(-2), { id, message, icon }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 2000)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Portal de toasts */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium"
              style={{
                backgroundColor: 'var(--ui-surface)',
                border: '0.5px solid var(--ui-border)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                color: 'var(--ui-text)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <ToastIcon icon={toast.icon}/>
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

function ToastIcon({ icon }: { icon?: Toast['icon'] }) {
  const style = { color: 'var(--ui-accent)', flexShrink: 0 }
  switch (icon) {
    case 'heart':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="var(--ui-accent)" style={style}>
        <path d="M7 12.5s-6-3.9-6-7.8a3.5 3.5 0 0 1 6-2.3 3.5 3.5 0 0 1 6 2.3c0 3.9-6 7.8-6 7.8z"/>
      </svg>
    case 'volume':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--ui-accent)" strokeWidth="1.3" strokeLinecap="round" style={style}>
        <path d="M2 5H1v4h1l3.5 2.5V2.5L2 5zM9 5a3 3 0 0 1 0 4"/>
      </svg>
    case 'shuffle':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--ui-accent)" strokeWidth="1.3" strokeLinecap="round" style={style}>
        <path d="M2 4h2a3 3 0 0 1 3 3 3 3 0 0 0 3 3h2M2 10h2a3 3 0 0 0 3-3"/>
        <path d="M9 2.5l2.5 1.5-2.5 1.5M9 9l2.5 1.5-2.5 1.5"/>
      </svg>
    case 'next':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="var(--ui-accent)" style={style}>
        <path d="M2 3h1l4 4-4 4H2V3zm4 0h1l4 4-4 4H6V3z"/>
      </svg>
    case 'prev':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="var(--ui-accent)" style={style}>
        <path d="M12 3h-1L7 7l4 4h1V3zm-4 0H7L3 7l4 4h1V3z"/>
      </svg>
    case 'wave':
      return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--ui-accent)" strokeWidth="1.3" strokeLinecap="round" style={style}>
        <path d="M1 7 Q3 3 5 7 Q7 11 9 7 Q11 3 13 7"/>
      </svg>
    default:
      return null
  }
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider')
  return ctx
}