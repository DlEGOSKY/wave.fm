import { NextRequest, NextResponse } from 'next/server'
import { publicError } from './errors'
const buckets = new Map<string, { count: number; reset: number }>()
export function limitRequest(request: NextRequest) {
  const now = Date.now()
  for (const [key, bucket] of buckets) if (bucket.reset <= now) buckets.delete(key)
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  for (const [key, maximum] of [[ip, 20], ['__instance', 100]] as const) {
    let bucket = buckets.get(key)
    if (!bucket) {
      if (buckets.size >= 500) return NextResponse.json({ error: 'Servidor ocupado. Reintenta más tarde.', code: 'RATE_LIMITED' }, { status: 429, headers: { 'Retry-After': '60' } })
      bucket = { count: 0, reset: now + 60000 }
      buckets.set(key, bucket)
    }
    if (++bucket.count > maximum) return NextResponse.json({ error: 'Demasiadas solicitudes. Espera un minuto y reintenta.', code: 'RATE_LIMITED' }, { status: 429, headers: { 'Retry-After': '60' } })
  }
  return null
}
export function errorResponse(error: unknown) {
  const safe = publicError(error)
  return NextResponse.json({ error: safe.message, code: safe.code }, { status: safe.status })
}
