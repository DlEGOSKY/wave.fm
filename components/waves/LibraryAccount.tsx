'use client'
import { useEffect, useRef, useState } from 'react'
import { useLibraryAccount } from '@/hooks/useLibraryAccount'
import { getWaveById } from '@/lib/waves'

export default function LibraryAccount() {
  const account = useLibraryAccount()
  const [email, setEmail] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const reviewButton = useRef<HTMLButtonElement>(null)
  const hadPreview = useRef(false)
  useEffect(() => {
    if (account.preview) { if (!account.busy) heading.current?.focus(); hadPreview.current = true }
    else if (hadPreview.current && !account.busy) { reviewButton.current?.focus(); hadPreview.current = false }
  }, [account.preview, account.busy])
  if (!account.configured) return <p className="local-library-note">Tus waves se guardan en este navegador. Colecciones, favoritos e historial también permanecen en este dispositivo.</p>
  return <section className="library-account" aria-labelledby="account-title">
    <p className="eyebrow">TUS WAVES, EN OTROS DISPOSITIVOS</p><h2 id="account-title">Lleva tus waves contigo</h2>
    <p>Combina los nombres y ajustes de tus waves guardadas con tu cuenta. Primero revisas los cambios y después decides si confirmarlos.</p>
    <p className="library-account-scope">Solo waves guardadas. Colecciones, favoritos, historial y puntos de escucha siguen en este navegador.</p>
    {account.accountError ? <button className="quiet-button" onClick={account.retryAccount}>Reintentar cuenta</button> : account.user ? <>
      <p className="library-account-identity">Cuenta: {account.user.email}</p>
      {!account.preview && <div className="studio-actions"><button ref={reviewButton} className="action-button" disabled={!!account.busy} onClick={account.prepare}>{account.busy === 'review' ? 'Revisando…' : 'Revisar sincronización'}</button><button className="quiet-button" disabled={!!account.busy} onClick={account.signOut}>Cerrar sesión en este navegador</button></div>}
      {account.preview && account.plan && <div className="library-sync-preview" aria-labelledby="sync-preview-title" aria-busy={!!account.busy}>
        <h3 ref={heading} id="sync-preview-title" tabIndex={-1}>Revisa antes de combinar</h3>
        <p>Esta revisión corresponde a {account.user.email}. La versión más reciente de cada wave prevalece; una eliminación gana si ambas tienen la misma fecha.</p>
        <dl className="library-sync-counts"><div><dt>Hacia tu cuenta</dt><dd>{account.plan.changes.filter(change => change.direction === 'upload').length}</dd></div><div><dt>Hacia este navegador</dt><dd>{account.plan.changes.filter(change => change.direction === 'download').length}</dd></div></dl>
        {account.plan.changes.length ? <ul className="library-sync-changes">{account.plan.changes.map(({ record, direction }) => <li key={record.id}><strong>{record.name}</strong><span>{getWaveById(record.waveId)?.name} · {record.options.vocals === 'instrumental' ? 'Sin voces' : 'Selección completa'} · Inicio {record.options.entry + 1}</span><small>{record.deleted ? 'Sincronizar eliminación' : direction === 'upload' ? 'Guardar o actualizar en tu cuenta' : 'Guardar o actualizar en este navegador'}</small></li>)}</ul> : <p className="library-sync-empty">Las waves de esta cuenta y este navegador ya coinciden. No hace falta enviar cambios.</p>}
        <p>Resultado previsto: {account.plan.active} {account.plan.active === 1 ? 'wave guardada' : 'waves guardadas'}. Volveremos a comprobar la biblioteca antes de confirmar.</p>
        <div className="studio-actions">{!!account.plan.changes.length && <button className="action-button" disabled={!!account.busy} onClick={account.confirm}>{account.busy === 'sync' ? 'Sincronizando…' : 'Confirmar sincronización'}</button>}<button className="quiet-button" disabled={!!account.busy} onClick={account.cancel}>Cerrar revisión</button></div>
      </div>}
    </> : <form onSubmit={event => { event.preventDefault(); account.signIn(email) }}><label htmlFor="library-email">Correo electrónico</label><div><input id="library-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} disabled={!!account.busy} /><button className="action-button" disabled={!account.ready || !!account.busy}>{account.busy === 'email' ? 'Enviando…' : 'Recibir enlace de acceso'}</button></div></form>}
    <p role="status">{!account.ready ? 'Comprobando cuenta…' : account.message}</p>
  </section>
}
