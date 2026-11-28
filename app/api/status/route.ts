import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function GET() {
  return NextResponse.json({ catalogConfigured: !!process.env.YOUTUBE_API_KEY?.trim() }, { headers: { 'Cache-Control': 'no-store' } })
}
