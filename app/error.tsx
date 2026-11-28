'use client'
import Link from 'next/link'
export default function RouteError({ reset }: { reset: () => void }) {
  return <section className="empty-state" role="alert"><p className="eyebrow">NO PUDIMOS CONTINUAR</p><h1>No pudimos abrir esta sección.</h1><p>Inténtalo de nuevo para continuar.</p><button className="action-button" onClick={reset}>Reintentar</button><Link href="/">Volver al inicio</Link></section>
}
