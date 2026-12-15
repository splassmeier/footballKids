import { useState } from 'react'
import { photoForName, resolvePlayerName } from '../data/players.js'

function initials(name) {
  if (!name || name.startsWith('k.A.')) return '?'
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// Foto des Spielers (falls vorhanden), sonst Platzhalter mit Initialen.
export default function PlayerAvatar({ name, className = '' }) {
  const full = resolvePlayerName(name)
  const photo = photoForName(full)
  const [failed, setFailed] = useState(false)

  if (photo && !failed) {
    return (
      <img
        className={`player-avatar ${className}`}
        src={`${import.meta.env.BASE_URL}${photo}`}
        alt={full ? `Foto von ${full}` : ''}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <span
      className={`player-avatar player-avatar--placeholder ${className}`}
      role="img"
      aria-label={full ? `Kein Foto von ${full}` : 'Kein Foto vorhanden'}
      title={full || undefined}
    >
      {initials(full)}
    </span>
  )
}
