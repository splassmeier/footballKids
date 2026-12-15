import { useState } from 'react'
import { Award, BarChart3, ChevronDown, Flame, Goal, Shield, TrendingUp, Trophy } from 'lucide-react'
import { computeForm, computeSeasonStats, computeStats, resultLabel } from '../utils.js'
import PlayerAvatar from './PlayerAvatar.jsx'

function Stat({ value, label, tone }) {
  return (
    <div className={`stat-card ${tone ? `stat-${tone}` : ''}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

export function CollapsibleSection({ id, title, icon, open, onToggle, children, className = '' }) {
  return (
    <section className={`collapsible-section ${className} ${open ? 'is-open' : 'is-closed'}`.trim()}>
      <h3 className="collapsible-heading">
        <button
          type="button"
          className="collapsible-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
        >
          <span className="collapsible-title">
            {icon}
            {title}
          </span>
          <ChevronDown className="collapsible-chevron" size={18} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className="collapsible-body" hidden={!open}>
        {children}
      </div>
    </section>
  )
}

export function SeasonHeading({ season }) {
  return (
    <>
      <div className="season-heading">
        <div>
          <span className="section-kicker">{season.age} · {season.label}</span>
          <h2>{season.title}</h2>
          <p className="season-league">{season.league}</p>
        </div>
        {season.achievement && (
          <div className="achievement">
            <Award size={20} />
            <span>{season.achievement}</span>
          </div>
        )}
      </div>

      <p className="season-note">{season.note}</p>
    </>
  )
}

export default function SeasonSummary({ season }) {
  const [statsOpen, setStatsOpen] = useState(false)

  const leagueMatches = season.matches.filter((match) => match.competitionType === 'liga')
  const summaryMatches = leagueMatches.length > 0 ? leagueMatches : season.matches
  const stats = computeStats(summaryMatches)
  const form = computeForm(summaryMatches)
  const hasMatches = summaryMatches.length > 0

  const extra = computeSeasonStats(season)

  return (
    <div className="season-summary">
      {hasMatches ? (
        <>
          <CollapsibleSection
            id={`statistik-${season.id}`}
            title="Statistik"
            icon={<BarChart3 size={16} />}
            open={statsOpen}
            onToggle={() => setStatsOpen((value) => !value)}
          >
            <div className="stats-grid">
              <Stat value={stats.played} label="Spiele" />
              <Stat value={stats.wins} label="Siege" tone="win" />
              <Stat value={stats.draws} label="Unentschieden" tone="draw" />
              <Stat value={stats.losses} label="Niederlagen" tone="loss" />
              <Stat value={`${stats.goalsFor}:${stats.goalsAgainst}`} label="Tore" />
            </div>

            <div className="form-row">
              <span className="form-label">
                <TrendingUp size={16} /> Form
              </span>
              <div className="form-pills">
                {form.map((result, index) => (
                  <span
                    key={index}
                    className={`form-pill form-${result}`}
                    title={resultLabel(result)}
                  >
                    {result === 'win' ? 'S' : result === 'draw' ? 'U' : 'N'}
                  </span>
                ))}
              </div>
            </div>

            <div className="season-extra">
              <div className="extra-stats-grid">
                <div className="extra-card">
                  <span className="extra-icon"><Goal size={16} /></span>
                  <div>
                    <strong>{extra.avgFor.toFixed(2)}</strong>
                    <small>Ø Tore pro Spiel</small>
                  </div>
                </div>
                <div className="extra-card">
                  <span className="extra-icon"><Shield size={16} /></span>
                  <div>
                    <strong>{extra.avgAgainst.toFixed(2)}</strong>
                    <small>Ø Gegentore</small>
                  </div>
                </div>
                <div className="extra-card">
                  <span className="extra-icon"><Trophy size={16} /></span>
                  <div>
                    <strong>{extra.cleanSheets}</strong>
                    <small>Zu-Null-Spiele</small>
                  </div>
                </div>
                <div className="extra-card">
                  <span className="extra-icon"><Flame size={16} /></span>
                  <div>
                    <strong>{extra.maxWinStreak}</strong>
                    <small>Längste Siegesserie</small>
                  </div>
                </div>
              </div>

              <div className="season-details-grid">
                <div className="detail-card">
                  <h3><Trophy size={16} /> Beste Torschützen</h3>
                  {extra.topScorers.length > 0 ? (
                    <ol className="scorer-list">
                      {extra.topScorers.map((s, i) => (
                        <li key={s.name}>
                          <span className="scorer-rank">{i + 1}</span>
                          <PlayerAvatar name={s.name} />
                          <span className="scorer-name">{s.name}</span>
                          <span className="scorer-goals">{s.goals}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="detail-muted">Keine Torschützen-Daten (noch) vorhanden.</p>
                  )}
                  {extra.ownGoalsFor > 0 && <p className="detail-muted">+ {extra.ownGoalsFor} Eigentor(e) des Gegners</p>}
                </div>

                <div className="detail-card">
                  <h3>Highlights</h3>
                  <ul className="highlight-list">
                    {extra.biggestWin && <li><span>Höchster Sieg</span><strong>{extra.biggestWin.gf}:{extra.biggestWin.ga} vs {extra.biggestWin.opponent}</strong></li>}
                    {extra.biggestLoss && <li><span>Höchste Niederlage</span><strong>{extra.biggestLoss.gf}:{extra.biggestLoss.ga} vs {extra.biggestLoss.opponent}</strong></li>}
                    <li><span>Zu Null</span><strong>{extra.cleanSheets} Spiele</strong></li>
                    <li><span>Ohne eigenes Tor</span><strong>{extra.failedToScore} Spiele</strong></li>
                    <li><span>Heim</span><strong>{extra.home.wins}S {extra.home.draws}U {extra.home.losses}N ({extra.home.goalsFor}:{extra.home.goalsAgainst})</strong></li>
                    <li><span>Auswärts</span><strong>{extra.away.wins}S {extra.away.draws}U {extra.away.losses}N ({extra.away.goalsFor}:{extra.away.goalsAgainst})</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </CollapsibleSection>
        </>
      ) : (
        <div className="archive-note">
          Die Einzelergebnisse dieser Saison sind im Archiv nicht vollständig
          dokumentiert – der Titel bleibt aber in Erinnerung.
        </div>
      )}
    </div>
  )
}
