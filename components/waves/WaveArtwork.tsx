import { useId } from 'react'
import { Wave } from '@/types/wave'
// Original vector illustrations for wave identities, not covers of the videos inside.
export default function WaveArtwork({ wave }: { wave: Pick<Wave, 'color'> & { id?: string } }) {
  const id = useId().replace(/:/g, '')
  const frames: Record<string, React.ReactNode> = {
    'night-drive': <>
      <path fill="#201b42" d="M0 0h400v300H0z" /><circle cx="280" cy="105" r="65" fill="#f29cbb" />
      <path fill="#39305c" d="M0 170l60-37 40 22 65-61 66 68 53-25 116 29v134H0z" />
      <path fill="#17172d" d="M0 200l130-27 70 7 200 22v98H0z" />
      <path fill="#9a8ee8" d="M187 177h25l135 123H45z" /><path fill="#25223e" d="M193 177h12l105 123H78z" />
      <path d="M199 191v10m0 12v18m0 19v38" stroke="#f9c2d5" strokeWidth="3" />
      <path d="M22 230h59m239-13h55M35 250h28" stroke="#897dc9" strokeWidth="2" />
      <path d="M38 70h49m-24-24v48" stroke="#f2c7e1" strokeWidth="1.5" />
    </>,
    'focus-deep': <>
      <path fill="#d4dfc9" d="M0 0h400v300H0z" /><path fill="#1f554d" d="M66 300V100a100 100 0 01200 0v200z" />
      <path fill="#f6eccd" d="M88 300V100a78 78 0 01156 0v200z" />
      <path fill="#b2bfa6" d="M88 195l156-73v178H88z" /><path fill="#6b8973" d="M88 235l156-64v129H88z" /><path fill="#365f52" d="M88 275l156-58v83H88z" />
      <path fill="#e9d7a6" d="M266 300V123l57 25v152z" /><path fill="#9cae91" d="M323 148l52-25v177h-52z" />
      <circle cx="327" cy="62" r="22" fill="#f7efda" /><path d="M22 25h35m-35 8h22" stroke="#365f52" strokeWidth="2" />
    </>,
    'chill-wave': <>
      <path fill="#b0d9e1" d="M0 0h400v300H0z" /><circle cx="274" cy="85" r="45" fill="#f3efd5" />
      <path fill="#5fa8b5" d="M0 161q100-78 200 0t200 0v139H0z" /><path fill="#297989" d="M0 197q100-78 200 0t200 0v103H0z" /><path fill="#154e62" d="M0 240q100-78 200 0t200 0v60H0z" />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M-20 ${210 + i * 15}q100-64 210 0t230 0`} stroke="#d3e9df" strokeOpacity={.6 - i * .12} strokeWidth="1.5" />)}
      <path d="M34 52h52m-26-10v20" stroke="#286274" strokeWidth="1.5" />
    </>,
    'jazz-cafe': <>
      <path fill="#c87656" d="M0 0h400v300H0z" /><path fill="#efbf8b" d="M0 0h118v300H0z" />
      <path d="M20 0v300m38-300v300m38-300v300" stroke="#b36848" strokeWidth="1" /><circle cx="237" cy="165" r="115" fill="#332c2b" />
      {[75, 85, 96, 105].map(r => <circle key={r} cx="237" cy="165" r={r} stroke="#6f5750" strokeWidth="1" />)}
      <circle cx="237" cy="165" r="40" fill="#dfb781" /><circle cx="237" cy="165" r="6" fill="#332c2b" />
      <path d="M323 12v104l-50 40" stroke="#f6dcc0" strokeWidth="7" strokeLinecap="round" />
      <path d="M29 235h46v27a23 23 0 01-46 0z" fill="#fff0d6" /><path d="M75 240c29-7 29 30-2 19M40 219q-8-10 0-20m16 20q-8-10 0-20" stroke="#fff0d6" strokeWidth="4" />
    </>,
    'good-vibes': <>
      <path fill="#f2d680" d="M0 0h400v300H0z" /><circle cx="225" cy="144" r="91" fill="#ed784d" /><circle cx="225" cy="144" r="54" fill="#f7e6a5" />
      <path d="M0 243c85-95 140 75 230-9s137-53 170-21v87H0z" fill="#6d8656" /><path d="M0 281c86-95 140 75 230-9s137-53 170-21" stroke="#a9b375" strokeWidth="12" />
      <path d="M61 42v63m-31-31h63m-53-22l43 44m0-44L40 96" stroke="#8b6942" strokeWidth="2" /><circle cx="347" cy="53" r="8" fill="#6d8656" />
    </>,
    'gym-mode': <>
      <path fill="#c7e86b" d="M0 0h400v300H0z" /><path fill="#20362f" d="M0 300L162 0h80L80 300zM145 300L307 0h80L225 300zM290 300L400 96v148l-30 56z" />
      <path d="M0 215h400M0 227h400" stroke="#e7f6b9" strokeWidth="2" /><path d="M31 30h50m-25-10v20" stroke="#20362f" strokeWidth="2" /><path d="M280 266h89m-65 10h65" stroke="#c7e86b" strokeWidth="3" />
    </>,
  }
  return <svg className="wave-card-art" data-artwork={wave.id} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
    {frames[wave.id ?? ''] ?? <><rect width="400" height="300" fill={wave.color.bg} /><circle cx="200" cy="150" r="100" stroke={wave.color.secondary} strokeWidth="2" /><path d="M50 150h300M200 40v220" stroke={wave.color.primary} strokeWidth="2" /></>}
    <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#fff" fillOpacity=".12" /></pattern></defs>
    <rect width="400" height="300" fill={`url(#${id})`} />
  </svg>
}
