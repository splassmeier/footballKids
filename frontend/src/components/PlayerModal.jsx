import { useEffect, useMemo } from 'react'
import { Sparkles, X } from 'lucide-react'
import { computeScorerStats, formatShortDate, isPlayed } from '../utils.js'
import { resolvePlayerName } from '../data/players.js'
import { playerFunFacts } from '../data/playerFacts.js'
import PlayerAvatar from './PlayerAvatar.jsx'

export default function PlayerModal({ player, seasons, onClose }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const name = resolvePlayerName(player.name)
  const stats = useMemo(() => {
    const all = (seasons || []).flatMap((s) => s.matches).filter(isPlayed)
    const entry = computeScorerStats(all).tsv.find((x) => x.name === name)
    let hattricks = 0
    let max = 0
    let maxLabel = null
    let firstGoal = null
    for (const match of all) {
      let count = 0
      for (const event of match.events || []) {
        if (event.team === 'tsv' && event.type !== 'og' && resolvePlayerName(event.player) === name) {
          count += 1
          if (!firstGoal || match.date < firstGoal) firstGoal = match.date
        }
      }
      if (count >= 3) hattricks += 1
      if (count > max) {
        max = count
        maxLabel = `${match.gf}:${match.ga} gegen ${match.opponent} (${formatShortDate(match.date)})`
      }
    }
    return {
      goals: entry?.goals ?? 0,
      assists: entry?.assists ?? 0,
      hattricks,
      max,
      maxLabel,
      firstGoal,
    }
  }, [name, seasons])

  const facts = playerFunFacts[name] || []

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal player-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Profil von ${name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Schließen">
          <X size={18} />
        </button>

        <div className="player-modal-head">
          <PlayerAvatar name={name} className="player-avatar--lg" />
          <div>
            <span className="section-kicker">Nr. {player.number} · TSV St. Jürgen</span>
            <h2>{name}</h2>
          </div>
        </div>

        <div className="stats-grid player-stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.goals}</span>
            <span className="stat-label">Tore</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.assists}</span>
            <span className="stat-label">Vorlagen</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.hattricks}</span>
            <span className="stat-label">Hattricks</span>
          </div>
        </div>

        {stats.max >= 3 && stats.maxLabel && (
          <p className="detail-muted player-best-game">
            Bestes Spiel: {stats.max} Tore ({stats.maxLabel})
          </p>
        )}
        {stats.firstGoal && (
          <p className="detail-muted player-best-game">
            Erstes dokumentiertes Tor: {formatShortDate(stats.firstGoal)}
          </p>
        )}

        {facts.length > 0 && (
          <div className="modal-section">
            <h3>
              <Sparkles size={16} /> Gut zu wissen
            </h3>
            <ul className="player-facts">
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="detail-muted">
          Anekdoten aus den Berichten der TSV Aktuell; Tore und Vorlagen aus den dokumentierten Spielverläufen.
        </p>
      </div>
    </div>
  )
}
