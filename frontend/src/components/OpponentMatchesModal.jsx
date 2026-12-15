import { useEffect, useState } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { formatDate, formatShortDate, resultLabel, resultOf } from '../utils.js'
import ScorerStats from './ScorerStats.jsx'

export default function OpponentMatchesModal({ opponent, row, matches = [], onClose, onOpenMatch }) {
  const [tab, setTab] = useState('spiele')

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

  // Newest first, grouped by season.
  const sorted = [...matches].sort((a, b) => {
    const timeA = `${a.date}T${a.time || '00:00'}`
    const timeB = `${b.date}T${b.time || '00:00'}`
    return timeB.localeCompare(timeA) || (b.id || '').localeCompare(a.id || '')
  })
  const groups = []
  for (const match of sorted) {
    const last = groups[groups.length - 1]
    if (last && last.label === match.seasonLabel) last.matches.push(match)
    else groups.push({ label: match.seasonLabel, age: match.seasonAge, matches: [match] })
  }

  const renderMatch = (match) => {
    const result = resultOf(match)
    const homeTeam = match.home ? 'TSV St. Jürgen' : match.opponent
    const awayTeam = match.home ? match.opponent : 'TSV St. Jürgen'
    // Score follows the displayed team order (home : away), like in the match scoreboard.
    const homeGoals = match.home ? match.gf : match.ga
    const awayGoals = match.home ? match.ga : match.gf
    const content = (
      <>
        <span className="opp-match-date">
          <strong>{formatShortDate(match.date)}</strong>
          <small>{match.time ? `${match.time} Uhr` : ''}</small>
        </span>
        <span className="opp-match-main">
          <span className="opp-match-teams">
            <strong className={match.home ? 'tsv' : ''}>{homeTeam}</strong>
            <span className="team-vs">vs.</span>
            <strong className={match.home ? '' : 'tsv'}>{awayTeam}</strong>
          </span>
          <span className="match-meta">
            <span className="competition-tag">{match.competition}</span>
            <span className={`venue-tag ${match.home ? 'home' : 'away'}`}>
              {match.home ? 'Heim' : 'Auswärts'}
            </span>
            <span>{match.venue}</span>
          </span>
        </span>
        <span className="opp-match-score">
          <span className="score">
            {homeGoals ?? '–'}:{awayGoals ?? '–'}
          </span>
          <span className={`result-badge badge-${result}`} title={resultLabel(result)}>
            {result === 'win' ? 'Sieg' : result === 'draw' ? 'Remis' : result === 'loss' ? 'Niederlage' : 'Termin'}
          </span>
        </span>
        {onOpenMatch && <ChevronRight className="match-chevron opp-match-chevron" size={20} />}
      </>
    )

    const className = `opponent-match result-${result}`
    const label = `${formatDate(match.date)}: ${homeTeam} gegen ${awayTeam}, ${homeGoals}:${awayGoals}`

    return onOpenMatch ? (
      <button key={match.id} type="button" className={className} aria-label={label} onClick={() => onOpenMatch(match)}>
        {content}
      </button>
    ) : (
      <div key={match.id} className={className} aria-label={label}>
        {content}
      </div>
    )
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Alle Spiele gegen ${opponent}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Schließen">
          <X size={20} />
        </button>

        <div className="modal-top">
          <span className="section-kicker">Gesamtstatistik · Gegner</span>
          <h2 className="opponent-modal-title">TSV St. Jürgen vs. {opponent}</h2>
          {row && (
            <p className="opponent-modal-summary">
              {row.played} Spiele · {row.wins} Siege, {row.draws} Unentschieden, {row.losses}{' '}
              Niederlagen · {row.gf}:{row.ga} Tore · {row.points} Punkte
            </p>
          )}
        </div>

        <div className="modal-tabs" role="tablist" aria-label="Inhalte">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spiele'}
            className={`modal-tab${tab === 'spiele' ? ' is-active' : ''}`}
            onClick={() => setTab('spiele')}
          >
            Spiele
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tore'}
            className={`modal-tab${tab === 'tore' ? ' is-active' : ''}`}
            onClick={() => setTab('tore')}
          >
            Torstatistik
          </button>
        </div>

        {tab === 'tore' ? (
          <div className="modal-section">
            <ScorerStats matches={matches} opponentName={opponent} />
          </div>
        ) : (
        <div className="opponent-match-groups">
          {groups.map((group) => (
            <section className="modal-section opponent-match-group" key={group.label}>
              <h3>
                {group.age} · Saison {group.label}
              </h3>
              <div className="opponent-match-list">{group.matches.map(renderMatch)}</div>
            </section>
          ))}
          {onOpenMatch && (
            <p className="opponent-modal-note">
              Ein Klick auf ein Spiel öffnet Verlauf, Aufstellung und Presse.
            </p>
          )}
        </div>
        )}
      </div>
    </div>
  )
}
