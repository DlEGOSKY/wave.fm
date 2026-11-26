// === components/waves/WaveCard.tsx ===
'use client'

import WaveArtwork from './WaveArtwork'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Wave } from '@/types/wave'
import { usePlayer } from '@/context/PlayerContext'
import { applyWaveColors } from '@/lib/utils'

interface WaveCardProps {
  wave: Wave
  index: number
}

function EnergyBars({ level, color }: { level: 1 | 2 | 3 | 4 | 5; color: string }) {
  const heights = [40, 65, 100, 75, 50]
  return (
    <div className="flex items-end gap-0.5" style={{ height: 14 }}>
      {heights.map((h, i) => (
        <div key={i} style={{
          width: 3,
          height: `${h}%`,
          borderRadius: 1,
          backgroundColor: i < level ? color : 'transparent',
          border: `1px solid ${i < level ? color : color + '30'}`,
        }} />
      ))}
    </div>
  )
}

export default function WaveCard({ wave, index }: WaveCardProps) {
  const router = useRouter()
  const { state } = usePlayer()
  const isActive = state.activeWave?.id === wave.id

  const handleClick = () => {
    applyWaveColors(wave.color)
    router.push(`/wave/${wave.id}`)
  }

  return (
    <motion.button
      onClick={handleClick}
      className="relative w-full text-left rounded-xl overflow-hidden cursor-pointer focus:outline-none group"
      style={{
        background: wave.gradient,
        border: isActive
          ? `1.5px solid ${wave.color.primary}`
          : `0.5px solid ${wave.color.primary}22`,
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.6), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
    >
      <WaveArtwork wave={wave} />
      <div className="p-4 relative">
        {isActive && (
          <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: wave.color.primary }} />
        )}
        <h3 className="font-display font-semibold text-base leading-tight mb-1 tracking-tight"
          style={{ color: wave.color.secondary }}>
          {wave.name}
        </h3>
        <p className="text-[11px] mb-4 leading-relaxed"
          style={{ color: wave.color.secondary, opacity: 0.9 }}>
          {wave.tagline}
        </p>
        <div className="flex items-center justify-between">
          <EnergyBars level={wave.energy} color={wave.color.primary} />
          <div className="w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ backgroundColor: wave.color.primary + '25' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
              stroke={wave.color.primary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1.5 5h7M5 1.5l3.5 3.5L5 8.5" />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 30% 50%, ${wave.color.primary}10 0%, transparent 70%)` }} />
    </motion.button>
  )
}