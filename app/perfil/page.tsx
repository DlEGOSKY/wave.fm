// === app/perfil/page.tsx ===
// Página de perfil — estadísticas locales y historial de mood.
// Sin backend, sin cuenta — todo viene de localStorage.

'use client'

import MoodHistory from '@/components/mood/MoodHistory'

export default function PerfilPage() {
  return (
    <div className="px-7 py-8 max-w-lg">
      <div className="mb-8">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold text-white flex-shrink-0"
            style={{ backgroundColor: 'var(--wave-primary)' }}
          >
            JR
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-wave-text tracking-tight">
              Juan Rodríguez
            </h1>
            <p className="text-xs text-wave-muted">Oyente desde 2024</p>
          </div>
        </div>
      </div>

      <div className="mb-3">
        <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-6">
          Tu sonido en números
        </p>
        <MoodHistory />
      </div>
    </div>
  )
}
