'use client'
import Link from 'next/link'
import { useSavedWaves } from '@/hooks/useSavedWaves'
import { useFavoritos } from '@/hooks/useFavoritos'
import { recommendWaves } from '@/lib/wave-recommendations'
import WaveArtwork from './WaveArtwork'

export default function RecommendedWaves() {
  const { saved } = useSavedWaves()
  const { favoritos } = useFavoritos()
  const recommendations = recommendWaves(saved, favoritos)
  if (!recommendations.length) return null
  return <section className="recommended-waves" aria-labelledby="recommendations-title">
    <div className="section-heading"><div><p className="eyebrow">A PARTIR DE TUS ELECCIONES</p><h2 id="recommendations-title">Otro camino para ti</h2></div><span>En este dispositivo</span></div>
    <div className="recommendation-grid">{recommendations.map(({ wave, reason }) => <Link key={wave.id} href={'/wave/' + wave.id} className="recommendation-card"><WaveArtwork wave={wave} /><div><h3>{wave.name}</h3><p>{reason}</p></div><span aria-hidden="true">↗</span></Link>)}</div>
    <details className="recommendation-explanation"><summary>¿Cómo se eligen?</summary><p>Comparamos tus waves guardadas y los videos de tus favoritos con nuestras seis selecciones editoriales: videos en común, momento y nivel de energía. Las waves que ya guardaste no se repiten aquí. El cálculo ocurre en este navegador y no envía tus favoritos a ningún servidor.</p></details>
  </section>
}
