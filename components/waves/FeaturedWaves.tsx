'use client'
import { useState } from 'react'
import Link from 'next/link'
import { EDITORIAL_WAVES } from '@/lib/wave-sessions'
import { getWaveById } from '@/lib/waves'
import WaveArtwork from './WaveArtwork'
const FILTERS = [{ id: 'all', name: 'Todas' }, { id: 'focus', name: 'Concentración' }, { id: 'calm', name: 'Bajar el ritmo' }, { id: 'energy', name: 'Subir energía' }, { id: 'night', name: 'De noche' }] as const
export default function FeaturedWaves() {
  const [filter, setFilter] = useState<string>('all')
  return <section className="featured-waves" aria-labelledby="featured-title"><div className="section-heading"><div><p className="eyebrow">ELIGE EL AMBIENTE</p><h2 id="featured-title">Un momento. Una wave.</h2></div><span>06 selecciones editoriales</span></div>
    <div className="moment-filters" aria-label="Elegir momento">{FILTERS.map(item => <button key={item.id} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.name}</button>)}</div>
    <div className="featured-grid">{EDITORIAL_WAVES.filter(profile => filter === 'all' || profile.moment === filter).map(profile => {
      const wave = getWaveById(profile.id)!
      return <Link key={profile.id} href={`/wave/${wave.id}`} className="featured-card" style={{ '--card-accent': wave.color.primary } as React.CSSProperties}><div className="featured-art"><WaveArtwork wave={wave} /><span className="card-energy">Energía {wave.energy}/5</span><span className="card-play" aria-hidden="true">↗</span></div><div className="featured-copy"><h3>{wave.name}</h3><p>{profile.texture}</p><div><span>{profile.videos.length} videos · YouTube</span><span className="card-enter">Entrar <span aria-hidden="true">↗</span></span></div></div></Link>
    })}</div>
  </section>
}
