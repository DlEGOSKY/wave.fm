// === components/ui/LoadingWave.tsx ===
// Skeleton de carga con barras animadas — se muestra mientras
// la playlist de la wave se carga desde la API de YouTube.

'use client'

export default function LoadingWave({ message = 'Cargando wave...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-16">
      {/* Barras de onda animadas */}
      <div className="flex items-end gap-1" style={{ height: 40 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-1 rounded-sm bg-wave-border"
            style={{
              height: `${30 + Math.sin((i / 12) * Math.PI * 2) * 20}px`,
              animationName: 'wavePulse',
              animationDuration: `${0.8 + (i % 4) * 0.15}s`,
              animationDelay: `${(i / 12) * 0.4}s`,
              animationTimingFunction: 'ease-in-out',
              animationIterationCount: 'infinite',
              animationDirection: i % 2 === 0 ? 'alternate' : 'alternate-reverse',
              backgroundColor: 'var(--wave-primary)',
              opacity: 0.4,
            }}
          />
        ))}
      </div>
      <p className="text-xs text-wave-muted tracking-wide">{message}</p>
    </div>
  )
}
