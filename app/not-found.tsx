import Link from 'next/link'
export default function NotFound() {
  return <section className="empty-state"><p className="eyebrow">404 · FUERA DE FRECUENCIA</p><h1>Esta página no existe.</h1><p>Vuelve al inicio para encontrar tu próxima wave.</p><Link className="action-button" href="/">Explorar waves</Link></section>
}
