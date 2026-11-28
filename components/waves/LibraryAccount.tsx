'use client'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { getLibraryClient, synchronizeLibrary } from '@/lib/library-cloud'
import { mergeCloudLibrary, SAVED_WAVES_KEY } from '@/hooks/useSavedWaves'
import { readList } from '@/lib/local-store'
import { isSavedWave } from '@/lib/wave-sessions'
export default function LibraryAccount() {
  const [client] = useState(getLibraryClient)
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!client) return
    let active = true
    client.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setUser(data.session?.user ?? null); setReady(true)
      if (error) setMessage('No pudimos recuperar tu cuenta. Puedes volver a iniciar sesión.')
    }).catch(() => { if (active) { setReady(true); setMessage('No pudimos conectar con tu cuenta.') } })
    const { data } = client.auth.onAuthStateChange((_event, session) => { if (active) { setUser(session?.user ?? null); setReady(true) } })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [client])
  if (!client) return <p className="local-library-note">Tus waves se guardan en este navegador. Favoritos e historial también permanecen en este dispositivo.</p>
  const signIn = async () => {
    setBusy(true); setMessage('')
    try {
      const { error } = await client.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/biblioteca` } })
      setMessage(error ? 'No se pudo enviar el enlace. Comprueba el correo e inténtalo de nuevo.' : 'Revisa tu correo y abre el enlace en este navegador para iniciar sesión.')
    } catch { setMessage('No se pudo conectar. Inténtalo de nuevo.') }
    finally { setBusy(false) }
  }
  const sync = async () => {
    setBusy(true); setMessage('')
    const userId = user?.id
    try {
      const remote = await synchronizeLibrary(client, readList(SAVED_WAVES_KEY, isSavedWave))
      const { data } = await client.auth.getSession()
      if (data.session?.user.id !== userId) return
      mergeCloudLibrary(remote)
      setMessage('Waves sincronizadas. Favoritos, historial y puntos de escucha permanecen locales.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'No se pudo sincronizar.') }
    finally { setBusy(false) }
  }
  return <section className="library-account" aria-labelledby="account-title"><h2 id="account-title">Lleva tus waves contigo</h2><p>Sincroniza los nombres y ajustes de tus waves guardadas. Elige cuándo subir la biblioteca de este dispositivo a tu cuenta.</p>
    {user ? <><p>Cuenta: {user.email}</p><div className="studio-actions"><button className="action-button" disabled={busy} onClick={() => void sync()}>{busy ? 'Sincronizando…' : 'Sincronizar mis waves'}</button><button className="quiet-button" disabled={busy} onClick={async () => { setBusy(true); try { const { error } = await client.auth.signOut(); setMessage(error ? 'No se pudo cerrar la sesión. Inténtalo de nuevo.' : 'Sesión cerrada. La biblioteca local se conserva.') } catch { setMessage('No se pudo cerrar la sesión.') } finally { setBusy(false) } }}>Cerrar sesión</button></div></> : <form onSubmit={event => { event.preventDefault(); void signIn() }}><label htmlFor="library-email">Correo electrónico</label><div><input id="library-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} /><button className="action-button" disabled={!ready || busy}>{busy ? 'Enviando…' : 'Recibir enlace de acceso'}</button></div></form>}
    <p role="status">{message}</p>
  </section>
}
