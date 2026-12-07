'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { getLibraryClient, readCloudLibrary, synchronizeLibrary } from '@/lib/library-cloud'
import { cloudDocuments, libraryFingerprint, reviewLibrary } from '@/lib/library-sync'
import { isSavedWave, mergeSavedWaves, SavedWave } from '@/lib/wave-sessions'
import { readList } from '@/lib/local-store'
import { mergeCloudLibrary, SAVED_WAVES_KEY } from './useSavedWaves'

const localLibrary = () => cloudDocuments(readList(SAVED_WAVES_KEY, isSavedWave))
type Review = { userId: string; local: SavedWave[]; remote: SavedWave[] }
type Operation = 'review' | 'sync' | 'email' | 'logout'
export function useLibraryAccount() {
  const [client] = useState(getLibraryClient)
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [accountError, setAccountError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState<Operation | null>(null)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState<Review | null>(null)
  const accountId = useRef<string | null>(null)
  const sequence = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const invalidate = useCallback(() => { sequence.current++; pending.current?.abort(); pending.current = null }, [])
  useEffect(() => {
    if (!client) return
    let alive = true
    let authEvents = 0
    const accept = (next: User | null) => {
      if (!alive) return
      const previous = accountId.current
      if (previous !== (next?.id ?? null)) {
        sequence.current++
        pending.current?.abort()
        pending.current = null
        setBusy(null)
        setPreview(null)
        setMessage(previous ? next ? 'La cuenta cambió. Revisa de nuevo antes de combinar bibliotecas.' : 'Sesión cerrada. La biblioteca local se conserva.' : '')
      }
      accountId.current = next?.id ?? null
      setUser(next); setReady(true); setAccountError(false)
    }
    const { data } = client.auth.onAuthStateChange((_event, session) => { authEvents++; accept(session?.user ?? null) })
    const revision = authEvents
    const timer = setTimeout(() => { if (alive && authEvents === revision) { setReady(true); setAccountError(true); setMessage('La cuenta no respondió. Tu biblioteca local sigue disponible.') } }, 15000)
    client.auth.getSession().then(({ data, error }) => {
      if (!alive || authEvents !== revision) return
      clearTimeout(timer)
      if (error) { setReady(true); setAccountError(true); setMessage('No pudimos recuperar tu cuenta. Puedes reintentarlo.') }
      else accept(data.session?.user ?? null)
    }).catch(() => {
      if (alive && authEvents === revision) { clearTimeout(timer); setReady(true); setAccountError(true); setMessage('No pudimos conectar con tu cuenta. Puedes reintentarlo.') }
    })
    return () => { alive = false; clearTimeout(timer); data.subscription.unsubscribe(); invalidate() }
  }, [client, attempt, invalidate])

  const run = async (operation: Operation, work: (signal: AbortSignal, active: () => boolean) => Promise<void>) => {
    if (!client || pending.current) return
    const id = ++sequence.current
    const controller = new AbortController()
    pending.current = controller
    setBusy(operation); setMessage('')
    const active = () => sequence.current === id && !controller.signal.aborted
    const timeoutMessage = operation === 'sync'
      ? 'No se pudo confirmar la sincronización a tiempo. Revisa de nuevo: la cuenta podría haber recibido los cambios.'
      : operation === 'email' ? 'No pudimos confirmar el envío a tiempo. Revisa tu correo antes de volver a solicitar el enlace.'
      : 'La operación tardó demasiado. Tu biblioteca local sigue disponible. Puedes reintentarlo.'
    let rejectAbort!: () => void
    const aborted = new Promise<never>((_resolve, reject) => {
      rejectAbort = () => reject(new Error(timeoutMessage))
      controller.signal.addEventListener('abort', rejectAbort, { once: true })
    })
    const timer = setTimeout(() => controller.abort(), 15000)
    try { await Promise.race([work(controller.signal, active), aborted]) }
    catch (error) { if (sequence.current === id) setMessage(error instanceof Error ? error.message : 'No se pudo completar la operación. Tus waves locales se conservan.') }
    finally {
      clearTimeout(timer)
      controller.signal.removeEventListener('abort', rejectAbort)
      if (sequence.current === id) { setBusy(null); pending.current = null }
    }
  }
  const prepare = () => {
    if (!client || !user) return
    const userId = user.id
    void run('review', async (signal, active) => {
      const remote = await readCloudLibrary(client, userId, signal)
      if (active() && accountId.current === userId) setPreview({ userId, local: localLibrary(), remote })
    })
  }
  const confirm = () => {
    if (!client || !preview || preview.userId !== accountId.current) return
    const reviewed = preview
    void run('sync', async (signal, active) => {
      const remote = await readCloudLibrary(client, reviewed.userId, signal)
      if (!active() || accountId.current !== reviewed.userId) return
      const local = localLibrary()
      if (libraryFingerprint(local) !== libraryFingerprint(reviewed.local) || libraryFingerprint(remote) !== libraryFingerprint(reviewed.remote)) {
        setPreview({ userId: reviewed.userId, local, remote })
        setMessage('La biblioteca cambió desde la revisión. Comprueba los cambios actualizados y vuelve a confirmar.')
        return
      }
      const result = await synchronizeLibrary(client, reviewed.local, reviewed.userId, signal)
      if (!active() || accountId.current !== reviewed.userId) return
      if (libraryFingerprint(result) !== libraryFingerprint(mergeSavedWaves(reviewed.remote, reviewed.local))) {
        setPreview({ userId: reviewed.userId, local: localLibrary(), remote: result })
        setMessage('La cuenta recibió la petición, pero cambió durante la sincronización. Revisa el resultado antes de guardarlo en este navegador.')
        return
      }
      const changedDuringSync = libraryFingerprint(localLibrary()) !== libraryFingerprint(reviewed.local)
      const merged = mergeCloudLibrary(result)
      setPreview(null)
      setMessage(!merged.persisted ? 'La cuenta respondió, pero este navegador no pudo guardar los cambios de forma permanente. Se conservan solo en esta pestaña.'
        : changedDuringSync ? 'Se combinó la respuesta con tus cambios más recientes. Revisa de nuevo para subir los cambios hechos durante la sincronización.'
        : 'Waves sincronizadas y guardadas en este navegador. Colecciones, favoritos, historial y puntos de escucha permanecen locales.')
    })
  }
  const signIn = (email: string) => {
    if (!client) return
    void run('email', async (_signal, active) => {
      const { error } = await client.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin + '/biblioteca' } })
      if (active()) setMessage(error ? 'No se pudo enviar el enlace. Comprueba el correo e inténtalo de nuevo.' : 'Revisa tu correo y abre el enlace en este navegador para iniciar sesión.')
    })
  }
  const signOut = () => {
    if (!client) return
    void run('logout', async (_signal, active) => {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error && active()) setMessage('No se pudo cerrar la sesión. Inténtalo de nuevo.')
      else if (active()) { accountId.current = null; setUser(null); setPreview(null); setMessage('Sesión cerrada. La biblioteca local se conserva.') }
    })
  }
  return {
    configured: !!client, user, ready, accountError, busy, message, preview,
    plan: preview ? reviewLibrary(preview.local, preview.remote) : null,
    prepare, confirm, signIn, signOut,
    cancel: () => { if (!pending.current) { setPreview(null); setMessage('Revisión cerrada. No se enviaron cambios.') } },
    retryAccount: () => { setReady(false); setAccountError(false); setAttempt(value => value + 1) },
  }
}
