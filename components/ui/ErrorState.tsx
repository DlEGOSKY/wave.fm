// === components/ui/ErrorState.tsx ===
// Estado de error con opción de reintentar.

'use client'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export default function ErrorState({
  message = 'Algo salió mal.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      {/* Ícono de error — SVG inline */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{ backgroundColor: '#EF444420' }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="9" cy="9" r="7" />
          <path d="M9 6v3.5M9 12.5v.5" />
        </svg>
      </div>

      <p className="text-sm text-wave-muted text-center max-w-xs">{message}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs px-4 py-2 rounded-md border border-wave-border text-wave-muted hover:text-wave-text hover:border-wave-elevated transition-colors"
        >
          Intentar de nuevo
        </button>
      )}
    </div>
  )
}
