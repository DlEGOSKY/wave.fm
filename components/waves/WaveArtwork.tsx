import { useId } from 'react'
import { Wave } from '@/types/wave'
// Original procedural SVG artwork; these are wave identities, never song covers.
export default function WaveArtwork({ wave }: { wave: Wave }) {
  const id = useId().replace(/:/g, '')
  return <svg className="wave-card-art" viewBox="0 0 240 120" fill="none" aria-hidden="true">
    <defs><radialGradient id={id}><stop stopColor={wave.color.primary} stopOpacity=".65" /><stop offset="1" stopColor={wave.color.primary} stopOpacity="0" /></radialGradient></defs>
    <ellipse cx="150" cy="60" rx="100" ry="72" fill={`url(#${id})`} />
    <g transform={`translate(135 60) rotate(${wave.energy * 19})`} stroke={wave.color.secondary}>
      {[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} rx={22 + i * 13} ry={48 - i * 5} transform={`rotate(${i * 23})`} strokeOpacity={.65 - i * .08} strokeWidth=".8" />)}
    </g>
    <circle cx="135" cy="60" r="4" fill={wave.color.secondary} />
    <path d="M12 101h20m-10-5v10M207 18h20m-10-5v10" stroke={wave.color.secondary} strokeOpacity=".35" />
  </svg>
}
