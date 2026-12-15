import { useMemo, useState } from 'react'
import { Flag, Goal, Home, Shield, TrendingUp, Trophy, User } from 'lucide-react'
import { computeScorerStats, computeStats, formatShortDate, isPlayed, resultOf, resultLabel } from '../utils.js'
import ScorerStats from './ScorerStats.jsx'

const COMP_LABELS = {
  liga: 'Liga',
  pokal: 'Pokal',
  freundschaft: 'Freundschaft',
  turnier: 'Turniere',
  halle: 'Halle',
}
const COMP_COLORS = {
  liga: '#1553b8',
  pokal: '#2f6fe0',
  freundschaft: '#ffd24a',
  turnier: '#1f9d63',
  halle: '#b07d1e',
}
const PLAYER_COLORS = ['#1553b8', '#2f6fe0', '#5b9bff', '#8fc0ff', '#1f9d63', '#ffd24a', '#b07d1e', '#e2574c']
const MINUTE_BUCKETS = ['1–15', '16–30', '31–45', '46–60', '61–70', '71+']
const OUTCOME_FILTERS = [
  { value: 'all', label: 'Alle Ergebnisse' },
  { value: 'win', label: 'Nur Siege' },
  { value: 'draw', label: 'Nur Unentschieden' },
  { value: 'loss', label: 'Nur Niederlagen' },
]

function Donut({ data, centerValue, centerLabel, emptyText }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  if (!total) return <p className="detail-muted">{emptyText}</p>
  const R = 42
  const C = 2 * Math.PI * R
  let offset = 0
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 100 100" className="donut-chart" role="img" aria-label="Kreisdiagramm">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#e8eef7" strokeWidth="16" />
        {data.map((slice) => {
          const len = (slice.value / total) * C
          const el = (
            <circle
              key={slice.label}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={slice.color}
              strokeWidth="16"
              strokeDasharray={`${Math.max(len - 1.5, 0)} ${C}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 50 50)"
            />
          )
          offset += len
          return el
        })}
        <text x="50" y="48" textAnchor="middle" className="donut-center-value">
          {centerValue}
        </text>
        <text x="50" y="62" textAnchor="middle" className="donut-center-label">
          {centerLabel}
        </text>
      </svg>
      <ul className="donut-legend">
        {data.map((slice) => (
          <li key={slice.label}>
            <span className="donut-dot" style={{ background: slice.color }} />
            <span className="donut-legend-label">{slice.label}</span>
            <strong>
              {slice.value} ({Math.round((slice.value / total) * 100)}%)
            </strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SeasonBars({ data }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.gf, d.ga]))
  return (
    <div className="bar-chart" role="img" aria-label="Tore pro Saison">
      {data.map((d) => (
        <div className="bar-group" key={d.label}>
          <div className="bar-pair">
            <div className="bar-col">
              <span className="bar-value">{d.gf}</span>
              <div className="bar bar-gf" style={{ height: `${Math.max((d.gf / max) * 130, 3)}px` }} />
            </div>
            <div className="bar-col">
              <span className="bar-value">{d.ga}</span>
              <div className="bar bar-ga" style={{ height: `${Math.max((d.ga / max) * 130, 3)}px` }} />
            </div>
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function MinuteBars({ buckets, gaBuckets }) {
  const max = Math.max(1, ...buckets, ...gaBuckets)
  return (
    <div className="minute-chart">
      <div className="chart-legend">
        <span className="legend-item"><span className="donut-dot" style={{ background: '#1553b8' }} /> TSV St. Jürgen</span>
        <span className="legend-item"><span className="donut-dot" style={{ background: '#e2574c' }} /> Gegner</span>
      </div>
      <div className="bar-chart minute-bars" role="img" aria-label="Tore nach Spielminute">
        {buckets.map((value, index) => (
          <div className={`bar-group ${index === 2 ? 'has-halftime-after' : ''}`} key={MINUTE_BUCKETS[index]}>
            <div className="bar-pair">
              <div className="bar-col">
                <span className="bar-value">{value}</span>
                <div className="bar bar-gf" style={{ height: `${Math.max((value / max) * 130, 3)}px` }} />
              </div>
              <div className="bar-col">
                <span className="bar-value">{gaBuckets[index]}</span>
                <div className="bar bar-ga" style={{ height: `${Math.max((gaBuckets[index] / max) * 130, 3)}px` }} />
              </div>
            </div>
            <span className="bar-label">{MINUTE_BUCKETS[index]}</span>
          </div>
        ))}
      </div>
      <span className="halftime-caption">Halbzeit nach 45 Minuten</span>
    </div>
  )
}

function HBarList({ items, onOpen, valueClass = 'bar-gf', emptyText }) {
  if (!items.length) return <p className="detail-muted">{emptyText}</p>
  const max = Math.max(1, ...items.map((item) => item.value))
  return (
    <ul className="hbar-list">
      {items.map((item, index) => (
        <li
          key={item.key}
          className={onOpen ? 'is-clickable' : ''}
          role={onOpen ? 'button' : undefined}
          tabIndex={onOpen ? 0 : undefined}
          onClick={onOpen ? () => onOpen(item.match) : undefined}
          onKeyDown={
            onOpen
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onOpen(item.match)
                  }
                }
              : undefined
          }
        >
          <span className="hbar-rank">{index + 1}</span>
          <span className="hbar-body">
            <span className="hbar-head">
              <span className="hbar-label">{item.label}</span>
              <strong className="hbar-value">{item.display}</strong>
            </span>
            <span className="hbar-track">
              <span className={`hbar-fill ${valueClass}`} style={{ width: `${(item.value / max) * 100}%` }} />
            </span>
            {item.sub && <span className="hbar-sub">{item.sub}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

function VenueCompare({ home, away }) {
  const col = (title, icon, s) => (
    <div className="venue-col">
      <h4>{icon} {title}</h4>
      <div className="venue-row"><span>Spiele</span><strong>{s.played}</strong></div>
      <div className="venue-row"><span>S / U / N</span><strong>{s.wins} / {s.draws} / {s.losses}</strong></div>
      <div className="venue-row"><span>Tore</span><strong>{s.goalsFor}:{s.goalsAgainst}</strong></div>
      <div className="venue-row"><span>Ø Tore / Spiel</span><strong>{s.played ? (s.goalsFor / s.played).toFixed(2) : '–'}</strong></div>
      <div className="venue-row"><span>Ø Gegentore</span><strong>{s.played ? (s.goalsAgainst / s.played).toFixed(2) : '–'}</strong></div>
      <div className="venue-row"><span>Zu-Null</span><strong>{s.cleanSheets}</strong></div>
    </div>
  )
  return (
    <div className="venue-compare">
      {col('Heimspiele', <Home size={15} />, home)}
      {col('Auswärtsspiele', <Flag size={15} />, away)}
    </div>
  )
}

export default function GoalStats({ seasons, onOpenMatch }) {
  const [seasonFilter, setSeasonFilter] = useState('all')
  const [compFilter, setCompFilter] = useState('all')
  const [venueFilter, setVenueFilter] = useState('all')
  const [outcomeFilter, setOutcomeFilter] = useState('all')

  const baseFiltered = useMemo(
    () =>
      seasons
        .flatMap((s) => s.matches.map((m) => ({ ...m, seasonId: s.id, seasonLabel: s.label, seasonAge: s.age })))
        .filter(isPlayed)
        .filter((m) => seasonFilter === 'all' || m.seasonId === seasonFilter)
        .filter((m) => compFilter === 'all' || m.competitionType === compFilter),
    [seasons, seasonFilter, compFilter],
  )

  const filtered = useMemo(
    () =>
      baseFiltered
        .filter((m) => venueFilter === 'all' || (venueFilter === 'heim' ? m.home : !m.home))
        .filter((m) => outcomeFilter === 'all' || resultOf(m) === outcomeFilter),
    [baseFiltered, venueFilter, outcomeFilter],
  )

  const stats = useMemo(() => computeStats(filtered), [filtered])
  const scorerStats = useMemo(() => computeScorerStats(filtered), [filtered])

  const byCompetition = useMemo(
    () =>
      Object.keys(COMP_LABELS)
        .map((type) => ({
          label: COMP_LABELS[type],
          color: COMP_COLORS[type],
          value: filtered.filter((m) => m.competitionType === type).reduce((sum, m) => sum + m.gf, 0),
        }))
        .filter((d) => d.value > 0),
    [filtered],
  )

  const outcomeData = useMemo(() => {
    const clean = filtered.filter((m) => m.ga === 0).length
    const scoreless = filtered.filter((m) => m.gf === 0).length
    const both = filtered.filter((m) => m.gf > 0 && m.ga > 0 && m.gf !== m.ga).length
    return [
      { label: 'Zu-Null-Spiele', value: clean, color: '#1f9d63' },
      { label: 'Ohne eigenes Tor', value: scoreless, color: '#e2574c' },
      { label: 'Beide Teams trafen (entschieden)', value: both, color: '#1553b8' },
    ].filter((d) => d.value > 0)
  }, [filtered])

  const goalsByOutcome = useMemo(() => {
    let wins = 0
    let draws = 0
    let losses = 0
    for (const m of filtered) {
      const r = resultOf(m)
      if (r === 'win') wins += m.gf
      else if (r === 'draw') draws += m.gf
      else losses += m.gf
    }
    return [
      { label: 'in Siegen', value: wins, color: '#1f9d63' },
      { label: 'bei Unentschieden', value: draws, color: '#ffd24a' },
      { label: 'in Niederlagen', value: losses, color: '#e2574c' },
    ].filter((d) => d.value > 0)
  }, [filtered])

  const scorerDonut = useMemo(() => {
    const top = scorerStats.tsv.slice(0, 5)
    const restGoals = scorerStats.tsv.slice(5).reduce((sum, s) => sum + s.goals, 0)
    const restCount = scorerStats.tsv.length - 5
    const slices = top.map((s, i) => ({ label: s.name, value: s.goals, color: PLAYER_COLORS[i % PLAYER_COLORS.length] }))
    if (restGoals > 0) slices.push({ label: `Sonstige (${restCount})`, value: restGoals, color: '#c7d6ef' })
    if (scorerStats.ownGoalsFor > 0) {
      slices.push({ label: 'Eigentore des Gegners', value: scorerStats.ownGoalsFor, color: '#1f9d63' })
    }
    return slices
  }, [scorerStats])

  const bySeason = useMemo(
    () =>
      seasons
        .map((s) => {
          const ms = filtered.filter((m) => m.seasonId === s.id)
          return {
            label: s.label,
            gf: ms.reduce((sum, m) => sum + m.gf, 0),
            ga: ms.reduce((sum, m) => sum + m.ga, 0),
            played: ms.length,
          }
        })
        .filter((d) => d.played > 0)
        .reverse(),
    [seasons, filtered],
  )

  const minuteBuckets = useMemo(() => {
    const gf = [0, 0, 0, 0, 0, 0]
    const ga = [0, 0, 0, 0, 0, 0]
    for (const match of filtered) {
      for (const event of match.events || []) {
        const minute = parseInt(event.minute, 10)
        if (!Number.isFinite(minute)) continue
        const idx = minute <= 15 ? 0 : minute <= 30 ? 1 : minute <= 45 ? 2 : minute <= 60 ? 3 : minute <= 70 ? 4 : 5
        if (event.team === 'tsv') gf[idx] += 1
        else ga[idx] += 1
      }
    }
    return { gf, ga }
  }, [filtered])

  const halfTime = useMemo(() => {
    const first = minuteBuckets.gf[0] + minuteBuckets.gf[1] + minuteBuckets.gf[2]
    const second = minuteBuckets.gf[3] + minuteBuckets.gf[4] + minuteBuckets.gf[5]
    return [
      { label: '1. Halbzeit', value: first, color: '#1553b8' },
      { label: '2. Halbzeit', value: second, color: '#5b9bff' },
    ].filter((d) => d.value > 0)
  }, [minuteBuckets])

  const venueCompare = useMemo(() => {
    const build = (ms) => {
      const s = computeStats(ms)
      s.cleanSheets = ms.filter((m) => m.ga === 0).length
      return s
    }
    return {
      home: build(baseFiltered.filter((m) => m.home)),
      away: build(baseFiltered.filter((m) => !m.home)),
    }
  }, [baseFiltered])

  const topMatches = useMemo(
    () =>
      [...filtered]
        .sort(
          (a, b) =>
            b.gf + b.ga - (a.gf + a.ga) ||
            b.gf - b.ga - (a.gf - a.ga) ||
            b.date.localeCompare(a.date),
        )
        .slice(0, 8)
        .map((m) => ({
          key: m.id,
          label: `${m.gf}:${m.ga} vs. ${m.opponent}`,
          value: m.gf + m.ga,
          display: `${m.gf + m.ga} Tore`,
          sub: `${m.home ? 'H' : 'A'} · ${formatShortDate(m.date)} · ${m.seasonAge} ${m.seasonLabel} · ${m.competition}`,
          match: m,
        })),
    [filtered],
  )

  const topOpponents = useMemo(() => {
    const map = new Map()
    for (const m of filtered) {
      const entry = map.get(m.opponent) ?? { name: m.opponent, goals: 0, ga: 0, matches: 0 }
      entry.goals += m.gf
      entry.ga += m.ga
      entry.matches += 1
      map.set(m.opponent, entry)
    }
    return [...map.values()]
      .sort((a, b) => b.goals - a.goals || b.ga - a.ga || a.name.localeCompare(b.name, 'de'))
      .slice(0, 8)
      .map((e) => ({
        key: e.name,
        label: e.name,
        value: e.goals,
        display: `${e.goals} Tore`,
        sub: `in ${e.matches} Spiel${e.matches > 1 ? 'en' : ''} · Bilanz ${e.goals}:${e.ga}`,
      }))
  }, [filtered])

  const records = useMemo(() => {
    if (!filtered.length) return {}
    const byDiff = [...filtered].sort((a, b) => b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf)
    const byTotal = [...filtered].sort((a, b) => b.gf + b.ga - (a.gf + a.ga))
    const chronological = [...filtered].sort((a, b) => a.date.localeCompare(b.date))
    let bestStreak = 0
    let currentStreak = 0
    for (const m of chronological) {
      if (resultOf(m) === 'win') {
        currentStreak += 1
        bestStreak = Math.max(bestStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    }
    return {
      biggestWin: byDiff[0],
      biggestLoss: byDiff[byDiff.length - 1],
      highestScoring: byTotal[0],
      mostGoals: [...filtered].sort((a, b) => b.gf - a.gf)[0],
      winStreak: bestStreak,
    }
  }, [filtered])

  const cleanSheets = filtered.filter((m) => m.ga === 0).length
  const failedToScore = filtered.filter((m) => m.gf === 0).length
  const withEvents = scorerStats.withEvents
  const matchLabel = (m) =>
    m ? `${m.gf}:${m.ga} vs. ${m.opponent} (${formatShortDate(m.date)}, ${m.seasonAge} ${m.seasonLabel})` : '–'
  const attributedTotal = scorerDonut.reduce((sum, d) => sum + d.value, 0)

  return (
    <div className="goal-stats">
      <div className="match-filters goal-filters">
        <div className="filter-field">
          <label htmlFor="goal-season-select">Jahr</label>
          <select id="goal-season-select" className="filter-select" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)}>
            <option value="all">Alle Jahre</option>
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({s.age})
              </option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="goal-comp-select">Wettbewerb</label>
          <select id="goal-comp-select" className="filter-select" value={compFilter} onChange={(e) => setCompFilter(e.target.value)}>
            <option value="all">Alle Wettbewerbe</option>
            {Object.entries(COMP_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="goal-venue-select">Ort</label>
          <select id="goal-venue-select" className="filter-select" value={venueFilter} onChange={(e) => setVenueFilter(e.target.value)}>
            <option value="all">Alle Spiele</option>
            <option value="heim">Nur Heim</option>
            <option value="auswaerts">Nur Auswärts</option>
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="goal-outcome-select">Ergebnis</label>
          <select id="goal-outcome-select" className="filter-select" value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value)}>
            {OUTCOME_FILTERS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="detail-muted">Keine Spiele für diese Filterauswahl.</p>
      ) : (
        <>
          <div className="extra-stats-grid goal-kpis">
            <div className="extra-card">
              <span className="extra-icon"><Goal size={16} /></span>
              <div><strong>{stats.goalsFor}</strong><small>Tore</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Shield size={16} /></span>
              <div><strong>{stats.goalsAgainst}</strong><small>Gegentore</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><TrendingUp size={16} /></span>
              <div><strong>{stats.diff > 0 ? `+${stats.diff}` : stats.diff}</strong><small>Tordifferenz</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Goal size={16} /></span>
              <div><strong>{stats.played ? (stats.goalsFor / stats.played).toFixed(2) : '0.00'}</strong><small>Ø Tore pro Spiel</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Shield size={16} /></span>
              <div><strong>{cleanSheets}</strong><small>Zu-Null-Spiele</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Shield size={16} /></span>
              <div><strong>{failedToScore}</strong><small>Spiele ohne eigenes Tor</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Trophy size={16} /></span>
              <div><strong>{stats.played}</strong><small>Spiele in Auswahl</small></div>
            </div>
            <div className="extra-card">
              <span className="extra-icon"><Goal size={16} /></span>
              <div><strong>{stats.played ? (stats.goalsAgainst / stats.played).toFixed(2) : '0.00'}</strong><small>Ø Gegentore / Spiel</small></div>
            </div>
          </div>

          <div className="goal-charts-grid">
            <div className="detail-card">
              <h3><Goal size={16} /> Tore nach Wettbewerb</h3>
              <Donut data={byCompetition} centerValue={stats.goalsFor} centerLabel="Tore" emptyText="Keine Tore in der Auswahl." />
            </div>
            <div className="detail-card">
              <h3><Shield size={16} /> Spielausgänge nach Toren</h3>
              <Donut data={outcomeData} centerValue={stats.played} centerLabel="Spiele" emptyText="Keine Spiele in der Auswahl." />
            </div>
          </div>

          <div className="goal-charts-grid">
            <div className="detail-card">
              <h3><User size={16} /> Torschützenverteilung</h3>
              <Donut
                data={scorerDonut}
                centerValue={attributedTotal}
                centerLabel="Tore"
                emptyText="Keine Torschützen-Daten in der Auswahl."
              />
              {scorerStats.unattributedFor > 0 && (
                <p className="detail-muted">
                  {scorerStats.unattributedFor} Tore ohne namentliche Zuordnung nicht enthalten.
                </p>
              )}
            </div>
            <div className="detail-card">
              <h3><TrendingUp size={16} /> Tore nach Ergebnis</h3>
              <Donut data={goalsByOutcome} centerValue={stats.goalsFor} centerLabel="Tore" emptyText="Keine Tore in der Auswahl." />
            </div>
          </div>

          <div className="goal-charts-grid">
            <div className="detail-card">
              <h3><Goal size={16} /> Tore nach Halbzeit</h3>
              <Donut data={halfTime} centerValue={minuteBuckets.gf.reduce((a, b) => a + b, 0)} centerLabel="Tore" emptyText="Keine Spielverlauf-Daten in der Auswahl." />
              {withEvents > 0 && withEvents < stats.played && (
                <p className="detail-muted">Aus Spielverläufen von {withEvents} von {stats.played} Spielen.</p>
              )}
            </div>
            <div className="detail-card">
              <h3><Home size={16} /> Heim vs. Auswärts</h3>
              <VenueCompare home={venueCompare.home} away={venueCompare.away} />
            </div>
          </div>

          <div className="detail-card goal-chart-card">
            <h3><TrendingUp size={16} /> Tore pro Saison (TSV / Gegner)</h3>
            <SeasonBars data={bySeason} />
          </div>

          <div className="detail-card goal-chart-card">
            <h3><Goal size={16} /> Tore nach Spielminute</h3>
            <MinuteBars buckets={minuteBuckets.gf} gaBuckets={minuteBuckets.ga} />
            <p className="detail-muted">
              Aus Spielverläufen von {withEvents} von {stats.played} Spielen.
            </p>
          </div>

          <div className="goal-charts-grid">
            <div className="detail-card">
              <h3><Trophy size={16} /> Torreichste Spiele</h3>
              <HBarList
                items={topMatches}
                onOpen={onOpenMatch}
                valueClass="bar-gf"
                emptyText="Keine Spiele in der Auswahl."
              />
              <p className="detail-muted">Klick öffnet das Spiel im Detail.</p>
            </div>
            <div className="detail-card">
              <h3><Flag size={16} /> Gegner mit meisten eigenen Toren</h3>
              <HBarList items={topOpponents} valueClass="bar-ga" emptyText="Keine Spiele in der Auswahl." />
            </div>
          </div>

          <div className="detail-card goal-chart-card">
            <h3><Trophy size={16} /> Rekorde in der Auswahl</h3>
            <ul className="highlight-list">
              <li><span>Höchster Sieg</span><strong>{matchLabel(records.biggestWin)}</strong></li>
              <li><span>Torreichstes Spiel</span><strong>{matchLabel(records.highestScoring)}</strong></li>
              <li><span>Meiste eigene Tore</span><strong>{matchLabel(records.mostGoals)}</strong></li>
              <li><span>Längste Siegesserie</span><strong>{records.winStreak} Spiele in Folge</strong></li>
              <li><span>Höchste Niederlage</span><strong>{matchLabel(records.biggestLoss)}</strong></li>
            </ul>
          </div>

          <ScorerStats matches={filtered} />
        </>
      )}
    </div>
  )
}
