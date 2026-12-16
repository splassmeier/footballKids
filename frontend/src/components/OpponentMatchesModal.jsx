import { useEffect, useState } from 'react'
import { ArrowLeftRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { formatDate, formatShortDate, resultLabel, resultOf } from '../utils.js'
import ScorerStats from './ScorerStats.jsx'

export default function OpponentMatchesModal({ opponent, row, matches = [], onClose, onOpenMatch }) {
  const [tab, setTab] = useState('spiele')
  const [selectedIds, setSelectedIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)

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

  const hasOppLineups = matches.some((m) => m.opponentLineup)
  const toggleSelect = (id) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const compareMatches = [...matches]
    .filter((m) => selectedIds.includes(m.id) && m.opponentLineup)
    .sort((a, b) => a.date.localeCompare(b.date))

  const cmpRows = (() => {
    const map = new Map()
    for (const match of compareMatches) {
      for (const sec of ['start', 'subs']) {
        for (const pl of match.opponentLineup[sec] || []) {
          const key =
            pl.name && pl.name !== 'k.A.' ? `n:${pl.name.toLowerCase()}` : `nr:${pl.number}`
          let entry = map.get(key)
          if (!entry) {
            entry = { name: pl.name, minNum: Infinity, cells: {} }
            map.set(key, entry)
          }
          entry.cells[match.id] = { status: sec, number: pl.number }
          const num = parseInt(pl.number, 10)
          if (!Number.isNaN(num)) entry.minNum = Math.min(entry.minNum, num)
          if (pl.name && pl.name !== 'k.A.') entry.name = pl.name
        }
      }
    }
    return [...map.values()].sort(
      (a, b) => a.minNum - b.minNum || a.name.localeCompare(b.name, 'de'),
    )
  })()

  const renderComparison = () => {
    const headerCell = (match) => {
      const homeGoals = match.home ? match.gf : match.ga
      const awayGoals = match.home ? match.ga : match.gf
      return (
        <th key={match.id}>
          {formatShortDate(match.date)}
          <small>
            {match.home ? 'Heim' : 'Auswärtig'} · {homeGoals ?? '–'}:{awayGoals ?? '–'}
          </small>
        </th>
      )
    }
    return (
      <div className="modal-section cmp-wrap">
        <button
          type="button"
          className="cmp-back-btn"
          onClick={() => setCompareOpen(false)}
        >
          <ChevronLeft size={16} /> Zurück zu den Spielen
        </button>
        <h3>Gegner-Aufstellungen im Vergleich</h3>
        <p className="detail-muted cmp-legend">
          <span className="cmp-chip start">7</span> Startelf&nbsp;&nbsp;
          <span className="cmp-chip subs">7</span> Ersatzbank&nbsp;&nbsp;
          <span className="cmp-diff-swatch" /> Zeile mit Unterschied (Spieler fehlt in einem Spiel, oder Status wechselt)
        </p>
        <div className="cmp-scroll">
          <table className="cmp-table">
            <thead>
              <tr>
                <th>Spieler</th>
                {compareMatches.map(headerCell)}
              </tr>
            </thead>
            <tbody>
              {cmpRows.map((entry) => {
                const statuses = compareMatches.map((m) => entry.cells[m.id]?.status)
                const isDiff =
                  statuses.some((s) => !s) || new Set(statuses.filter(Boolean)).size > 1
                return (
                  <tr key={entry.name + entry.minNum} className={isDiff ? 'is-diff' : ''}>
                    <td className="cmp-player">
                      {entry.name}
                      {entry.name === 'k.A.' && Number.isFinite(entry.minNum) ? ` (Nr. ${entry.minNum})` : ''}
                    </td>
                    {compareMatches.map((m) => {
                      const cell = entry.cells[m.id]
                      if (!cell) return <td key={m.id} className="cmp-absent">–</td>
                      return (
                        <td key={m.id}>
                          <span className={`cmp-chip ${cell.status}`}>{cell.number || '?'}</span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    )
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

    const rowElement = onOpenMatch ? (
      <button type="button" className={className} aria-label={label} onClick={() => onOpenMatch(match)}>
        {content}
      </button>
    ) : (
      <div className={className} aria-label={label}>
        {content}
      </div>
    )

    if (!match.opponentLineup) {
      return (
        <div key={match.id} className="opp-match-row">
          {rowElement}
        </div>
      )
    }

    return (
      <div key={match.id} className="opp-match-row">
        <label className="opp-match-check" title="Für den Aufstellungs-Vergleich auswählen">
          <input
            type="checkbox"
            checked={selectedIds.includes(match.id)}
            onChange={() => toggleSelect(match.id)}
            aria-label={`Spiel vom ${formatShortDate(match.date)} für den Vergleich auswählen`}
          />
        </label>
        {rowElement}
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
        ) : compareOpen ? (
          renderComparison()
        ) : (
          <>
            {hasOppLineups && (
              <div className="cmp-toolbar">
                <span>Mindestens 2 Spiele anhaken, um die Gegner-Aufstellungen zu vergleichen.</span>
                <button
                  type="button"
                  className="cmp-compare-btn"
                  disabled={compareMatches.length < 2}
                  onClick={() => setCompareOpen(true)}
                >
                  <ArrowLeftRight size={15} /> {compareMatches.length} Spiel(e) vergleichen
                </button>
              </div>
            )}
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
          </>
        )}
      </div>
    </div>
  )
}
