import React, { useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PlayerProvider, usePlayer } from '@/context/PlayerContext'
import { useFavoritos } from '@/hooks/useFavoritos'
import { useHistorial } from '@/hooks/useHistorial'
import { useMoodTracking } from '@/hooks/useMoodTracking'
import { useListeningRecorder } from '@/hooks/useListeningRecorder'
import { WAVES } from '@/lib/waves'
const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
let first: ReturnType<typeof useFavoritos>
let second: ReturnType<typeof useFavoritos>
let player: ReturnType<typeof usePlayer>
let history: ReturnType<typeof useHistorial>
function Favorites({ index }: { index: number }) { const value = useFavoritos(); useLayoutEffect(() => { if (index === 0) first = value; else second = value }); return null }
function Recorder() { const value = usePlayer(); const h = useHistorial(); useLayoutEffect(() => { player = value; history = h }); useListeningRecorder(); return null }
function Reader() { useMoodTracking(); return null }
beforeEach(() => { localStorage.clear(); vi.useFakeTimers() })
afterEach(() => { cleanup(); vi.useRealTimers() })
it('synchronizes favorites across consumers, deletion and cross-tab storage events', () => {
  render(<><Favorites index={0} /><Favorites index={1} /></>)
  act(() => first.toggleFavorito(track))
  expect(second.favoritos).toEqual([track])
  act(() => second.eliminarFavorito(track.id))
  expect(first.favoritos).toEqual([])
  act(() => { localStorage.setItem('wavefm:favoritos', JSON.stringify([track])); window.dispatchEvent(new StorageEvent('storage', { key: 'wavefm:favoritos' })) })
  expect(first.favoritos).toEqual([track]); expect(second.favoritos).toEqual([track])
})
it('tolerates corrupt or structurally invalid local data', () => {
  localStorage.setItem('wavefm:favoritos', '{bad json')
  render(<Favorites index={0} />)
  expect(first.favoritos).toEqual([])
  act(() => { localStorage.setItem('wavefm:favoritos', JSON.stringify([null, {}, { ...track, duration: -5 }, track])); window.dispatchEvent(new StorageEvent('storage', { key: 'wavefm:favoritos' })) })
  expect(first.favoritos).toEqual([track])
})
it('records only confirmed playback and excludes paused time with multiple read-only views', () => {
  render(<PlayerProvider><Recorder /><Reader /><Reader /></PlayerProvider>)
  act(() => player.playWave(WAVES[0], [track]))
  act(() => vi.advanceTimersByTime(10000))
  expect(history.historial).toEqual([])
  expect(localStorage.getItem('wavefm:mood-history')).toBeNull()
  act(() => player.dispatch({ type: 'SET_PLAYING', payload: true }))
  act(() => vi.advanceTimersByTime(5000))
  act(() => player.pause())
  const before = JSON.parse(localStorage.getItem('wavefm:mood-history')!)[0]
  expect(before.duration).toBeCloseTo(5)
  expect(before.tracksPlayed).toBe(1)
  expect(history.historial).toHaveLength(1)
  act(() => vi.advanceTimersByTime(60000))
  expect(JSON.parse(localStorage.getItem('wavefm:mood-history')!)[0].duration).toBeCloseTo(5)
  act(() => player.dispatch({ type: 'SET_PLAYING', payload: true }))
  act(() => vi.advanceTimersByTime(2000))
  expect(JSON.parse(localStorage.getItem('wavefm:mood-history')!)[0].duration).toBeCloseTo(7)
  expect(JSON.parse(localStorage.getItem('wavefm:mood-history')!)[0].tracksPlayed).toBe(1)
})

it('records a manually selected video without inventing a wave or mood session', () => {
  render(<PlayerProvider><Recorder /><Reader /></PlayerProvider>)
  act(() => player.playTrack(track))
  act(() => player.dispatch({ type: 'SET_PLAYING', payload: true }))
  act(() => vi.advanceTimersByTime(3000))
  expect(history.historial[0].track).toEqual(track)
  expect(history.historial[0].waveId).toBeNull()
  expect(localStorage.getItem('wavefm:mood-history')).toBeNull()
})
