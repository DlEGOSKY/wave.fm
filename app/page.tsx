// === app/page.tsx ===
'use client'

import CatalogNotice from '@/components/ui/CatalogNotice'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import { PERSONAL_SELECTION_VIEW } from '@/lib/waves'
import { motion } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import WaveGrid from '@/components/waves/WaveGrid'
import WaveAnimation from '@/components/ui/WaveAnimation'
import { useRouter } from 'next/navigation'
import FeaturedWaves from '@/components/waves/FeaturedWaves'
import SavedWaveLibrary from '@/components/waves/SavedWaveLibrary'

// Banner de wave activa
function ActiveWaveBanner() {
  const { state } = usePlayer()
  const router = useRouter()
  const { currentTrack, isPlaying } = state
  const activeWave = state.activeWave ?? PERSONAL_SELECTION_VIEW

  if (!currentTrack) return null

  return (
    <motion.button
      onClick={() => router.push('/reproductor')}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full text-left relative rounded-xl overflow-hidden mb-8 p-5 group"
      style={{
        background: activeWave.gradient,
        border: `0.5px solid ${activeWave.color.primary}44`,
      }}
      whileHover={{ scale: 1.005 }}
      whileTap={{ scale: 0.998 }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-medium tracking-[0.15em] uppercase mb-1"
            style={{ color: activeWave.color.primary, opacity: 0.7 }}>
            {isPlaying ? 'Sonando ahora' : 'Pausado'}
          </p>
          <h2 className="font-display font-bold text-2xl tracking-tight mb-0.5 truncate"
            style={{ color: activeWave.color.secondary }}>
            {activeWave.name}
          </h2>
          <p className="text-xs truncate"
            style={{ color: activeWave.color.primary, opacity: 0.6 }}>
            {currentTrack.title}
          </p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-4">
          <WaveAnimation width={64} height={24} barCount={16} />
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ backgroundColor: activeWave.color.primary + '30' }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
              stroke={activeWave.color.primary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 6h8M6 2l4 4-4 4" />
            </svg>
          </div>
        </div>
      </div>
    </motion.button>
  )
}

export default function HomePage() {
  const { state } = usePlayer()

  return (
    <div className="home-page px-6 py-7 max-w-5xl">
      <ActiveWaveBanner />

      {!state.currentTrack && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="home-hero mb-8"
        >
          <p className="eyebrow">MUSIC FOR YOUR MOMENT</p>
          <h1 className="home-title">Encuentra tu<br /><span>frecuencia.</span></h1>
          <p className="text-sm text-wave-muted">
            Entra en una selección, hazla tuya y vuelve a ella cuando quieras.
          </p>
        </motion.div>
      )}

      <FeaturedWaves />
      <SavedWaveLibrary compact />
      <details className="discovery-details"><summary>Explora más sonidos</summary><CatalogNotice /><WaveGrid /></details>
      <YouTubeLinkForm />
    </div>
  )
}
