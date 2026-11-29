'use client'
import Link from 'next/link'
import CatalogNotice from '@/components/ui/CatalogNotice'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import WaveGrid from '@/components/waves/WaveGrid'
import FeaturedWaves from '@/components/waves/FeaturedWaves'
import SavedWaveLibrary from '@/components/waves/SavedWaveLibrary'
import HomeListening from '@/components/waves/HomeListening'
import RecommendedWaves from '@/components/waves/RecommendedWaves'

export default function HomePage() {
  return <div className="home-page">
    <header className="home-heading"><div><p className="eyebrow">WAVE.FM / TU ESPACIO PARA ESCUCHAR</p><h1>¿A dónde te lleva la música?</h1></div><Link href="/biblioteca" className="home-library-link">Tu biblioteca <span aria-hidden="true">↗</span></Link></header>
    <HomeListening />
    <RecommendedWaves />
    <FeaturedWaves />
    <SavedWaveLibrary compact />
    <details className="discovery-details"><summary>Explora más sonidos <span aria-hidden="true">＋</span></summary><CatalogNotice /><WaveGrid /></details>
    <YouTubeLinkForm />
    <footer className="home-footer"><span>wave.fm</span><p>Una selección para cada momento. Hazla tuya.</p><span>EST. 2026</span></footer>
  </div>
}
