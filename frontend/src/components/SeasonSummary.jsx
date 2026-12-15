import { useState } from 'react'
import { Award, BarChart3, ChevronDown, Flame, Goal, Shield, TrendingUp, Trophy } from 'lucide-react'
import { canonicalOpponent, computeForm, computeSeasonStats, computeStats, isPlayed, resultLabel } from '../utils.js'
import StandingsTable from './StandingsTable.jsx'
import OpponentMatchesModal from './OpponentMatchesModal.jsx'
import PlayerAvatar from './PlayerAvatar.jsx'

function teamTokens(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .split(/[^a-zäöüß0-9]+/)
    .filter(Boolean)
    .filter((token) => token.length > 1 && !/^u\d+$/.test(token) && token !== '9er' && token !== 'zg')
    .sort()
}

// Table rows often use abbreviated names from fussball.de (e.g. "SV Lilienthal-Falk. (U15)",
// "JSG Meyenburg/Asch. I (U13)") and occasionally a different word order
// ("JSG Axstedt/Born./Wall."). Compare sorted tokens, allowing abbreviations.
function teamMatchesOpponent(team, opponent) {
  const a = teamTokens(team)
  const b = teamTokens(opponent)
  if (!a.length || a.length !== b.length) return false
  return a.every((token, index) => token === b[index] || token.startsWith(b[index]) || b[index].startsWith(token))
}

function Stat({ value, label, tone }) {
  return (
    <div className={`stat-card ${tone ? `stat-${tone}` : ''}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function CollapsibleSection({ id, title, icon, open, onToggle, children }) {
  return (
    <section className={`collapsible-section ${open ? 'is-open' : 'is-closed'}`}>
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

export default function SeasonSummary({ season, tables = {}, onOpenMatch }) {
  const [statsOpen, setStatsOpen] = useState(false)
  const [tableOpen, setTableOpen] = useState(false)
  const [tableOpponent, setTableOpponent] = useState(null)

  const leagueMatches = season.matches.filter((match) => match.competitionType === 'liga')
  const summaryMatches = leagueMatches.length > 0 ? leagueMatches : season.matches
  const stats = computeStats(summaryMatches)
  const form = computeForm(summaryMatches)
  const hasMatches = summaryMatches.length > 0

  const extra = computeSeasonStats(season)
  const leagueComps = [...new Set(season.matches.filter((m) => m.competitionType === 'liga' && m.gf != null).map((m) => m.competition))]
  const availableTables = leagueComps
    .flatMap((comp) => {
      const prefix = `${season.id}__${comp}`
      return Object.entries(tables)
        .filter(([key]) => key === prefix || key.startsWith(`${prefix}__`))
        .sort(([a], [b]) => (a === prefix ? -1 : b === prefix ? 1 : a.localeCompare(b)))
        .map(([, table]) => ({ comp, table }))
    })
    .filter((x) => x.table?.rows?.length)

  const matchesForTeam = (team, comp) =>
    season.matches
      .filter((m) => isPlayed(m) && m.competition === comp && teamMatchesOpponent(team, canonicalOpponent(m.opponent)))
      .map((m) => ({ ...m, seasonId: season.id, seasonLabel: season.label, seasonAge: season.age }))

  const tableOpponentMatches = tableOpponent ? matchesForTeam(tableOpponent.team, tableOpponent.comp) : []
  const tableOpponentStats = computeStats(tableOpponentMatches)
  const tableOpponentRow = {
    played: tableOpponentStats.played,
    wins: tableOpponentStats.wins,
    draws: tableOpponentStats.draws,
    losses: tableOpponentStats.losses,
    gf: tableOpponentStats.goalsFor,
    ga: tableOpponentStats.goalsAgainst,
    points: tableOpponentStats.wins * 3 + tableOpponentStats.draws,
  }

  return (
    <div className="season-summary">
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

          {availableTables.length > 0 && (
            <CollapsibleSection
              id={`endtabelle-${season.id}`}
              title={availableTables.length === 1 ? `Endtabelle · ${availableTables[0].comp}` : 'Endtabelle'}
              icon={<Trophy size={16} />}
              open={tableOpen}
              onToggle={() => setTableOpen((value) => !value)}
            >
              {availableTables.map(({ comp, table }) => (
                <div key={table.sourceUrl || comp} className="standings-wrap">
                  {availableTables.length > 1 && <div className="standings-comp">{table.label || comp}</div>}
                  <StandingsTable
                    rows={table.rows}
                    isLinkable={(team) => matchesForTeam(team, comp).length > 0}
                    onTeamOpen={(team) => setTableOpponent({ team, comp })}
                  />
                  <p className="table-source">
                    Quelle: <a href={table.sourceUrl} target="_blank" rel="noreferrer">fussball.de</a>
                    {table.fetchedAt && <> · Stand {new Date(table.fetchedAt).toLocaleDateString('de-DE')}</>}
                  </p>
                  <p className="table-source">Ein Team anklicken, um alle Spiele gegen ihn zu sehen.</p>
                </div>
              ))}
            </CollapsibleSection>
          )}
        </>
      ) : (
        <div className="archive-note">
          Die Einzelergebnisse dieser Saison sind im Archiv nicht vollständig
          dokumentiert – der Titel bleibt aber in Erinnerung.
        </div>
      )}

      {tableOpponent && tableOpponentMatches.length > 0 && (
        <OpponentMatchesModal
          opponent={tableOpponentMatches[0].opponent}
          row={tableOpponentRow}
          matches={tableOpponentMatches}
          onClose={() => setTableOpponent(null)}
          onOpenMatch={
            onOpenMatch
              ? (match) => {
                  setTableOpponent(null)
                  onOpenMatch(match)
                }
              : undefined
          }
        />
      )}
    </div>
  )
}
