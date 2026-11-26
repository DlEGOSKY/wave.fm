'use client'
import { useCallback } from 'react'
import { useLocalList, isMoodEntry } from '@/lib/local-store'
// Read-only consumers. AppShell is the sole owner of listening sessions.
export function useMoodTracking() {
  const [entries] = useLocalList('wavefm:mood-history', isMoodEntry)
  const readHistory = useCallback(() => entries, [entries])
  return { readHistory }
}
