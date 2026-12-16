import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CalendarDays, Clock, FileText, MapPin, Users, X } from 'lucide-react'
import { formatDate, resultLabel, resultOf } from '../utils.js'
import { formatPlayer, resolvePlayerName } from '../data/players.js'
import NewspaperArticle from './NewspaperArticle.jsx'
import StandingsTable from './StandingsTable.jsx'
import PlayerAvatar from './PlayerAvatar.jsx'

const eventLabels = {
  goal: 'Tor',
  og: 'Eigentor',
  pen: 'Elfmeter',
}

export default function MatchModal({ match, season, tables = {}, matchTables = {}, onClose }) {
  const [tab, setTab] = useState('match')
  const modalRef = useRef(null)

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

  useEffect(() => {
    setTab('match')
  }, [match?.id])

  if (!match) return null

  const result = resultOf(match)
  const homeTeam = match.home ? 'TSV St. Jürgen' : match.opponent
  const awayTeam = match.home ? match.opponent : 'TSV St. Jürgen'
  const homeGoals = match.home ? match.gf : match.ga
  const awayGoals = match.home ? match.ga : match.gf
  const hasArticle = Boolean(match.report?.body?.length)
  const hasDetails = match.events?.length || match.lineup || match.report
  const tableKey = `${season.id}__${match.competition}`
  const seasonTable = match.competitionType === 'liga' ? tables[tableKey] : null
  const matchTable = matchTables[match.id] || null
  const leagueTable = matchTable?.rows?.length ? matchTable : seasonTable
  const hasTable = Boolean(leagueTable?.rows?.length)
  const hasTabs = hasArticle || hasTable

  function selectTab(nextTab) {
    setTab(nextTab)
    modalRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Spiel TSV St. Jürgen gegen ${match.opponent}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Schließen">
          <X size={20} />
        </button>

        <div className="modal-top">
          <span className="section-kicker">
            {season.age} · {season.label} · {match.competition || season.league}
          </span>
        </div>

        <div className="scoreboard">
          <div className="scoreboard-team">
            <span className="scoreboard-name">{homeTeam}</span>
            <span className="scoreboard-role">Heim</span>
          </div>
          <div className="scoreboard-score">
            <span>{homeGoals ?? '–'}</span>
            <em>:</em>
            <span>{awayGoals ?? '–'}</span>
            <span className={`result-badge badge-${result}`}>{resultLabel(result)}</span>
          </div>
          <div className="scoreboard-team right">
            <span className="scoreboard-name">{awayTeam}</span>
            <span className="scoreboard-role">Auswärts</span>
          </div>
        </div>

        <div className="modal-meta">
          <span>
            <CalendarDays size={15} /> {formatDate(match.date)}
          </span>
          {match.time && (
            <span>
              <Clock size={15} /> {match.time} Uhr
            </span>
          )}
          <span>
            <MapPin size={15} /> {match.venue}
          </span>
        </div>

        {hasTabs && (
          <div className="modal-tabs" role="tablist" aria-label="Inhalte">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'match'}
              className={`modal-tab${tab === 'match' ? ' is-active' : ''}`}
              onClick={() => selectTab('match')}
            >
              Spiel
            </button>
            {hasArticle && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'press'}
                className={`modal-tab${tab === 'press' ? ' is-active' : ''}`}
                onClick={() => selectTab('press')}
              >
                Zeitung
              </button>
            )}
            {hasTable && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'table'}
                className={`modal-tab${tab === 'table' ? ' is-active' : ''}`}
                onClick={() => selectTab('table')}
              >
                Tabelle
              </button>
            )}
          </div>
        )}

        {tab === 'match' && (
          <>
            {!hasDetails && (
              <p className="modal-empty">
                {result === 'pending'
                  ? 'Für dieses Spiel liegt noch kein Ergebnis vor.'
                  : 'Spielverlauf und Aufstellung zu diesem Spiel liegen noch nicht vor.'}
              </p>
            )}

            {match.events?.length > 0 && (
              <section className="modal-section">
                <h3>Spielverlauf</h3>
                <ul className="timeline">
                  {match.events.map((event, index) => (
                    <li key={index} className={`timeline-item ${event.team}`}>
                      <span className="timeline-minute">
                        {event.minute != null ? `${event.minute}'` : '–'}
                      </span>
                      <span className="timeline-dot" />
                      <span className="timeline-body">
                        {event.team === 'tsv' && <PlayerAvatar name={event.player} />}
                        <strong>{event.team === 'tsv' ? resolvePlayerName(event.player) : event.player}</strong>
                        <small>
                          {eventLabels[event.type ?? 'goal']}
                          {event.note ? ` · ${event.note}` : ''}
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {match.lineup && (
              <section className="modal-section">
                <h3>
                  <Users size={18} /> Aufstellung
                </h3>
                <div className="lineup">
                  <div>
                    <span className="lineup-label">Startelf</span>
                    <ul className="lineup-list">
                      {match.lineup.start.map((player, index) => {
                        const p = formatPlayer(player, { isGk: index === 0 })
                        return (
                          <li key={`${p.name}-${index}`}>
                            <PlayerAvatar name={p.name} />
                            {p.isGk && <span className="player-index">TW</span>}
                            {p.number != null ? `${p.number} - ${p.name}` : p.name}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                  {match.lineup.subs?.length > 0 && (
                    <div>
                      <span className="lineup-label">Eingewechselt</span>
                      <ul className="lineup-list subs">
                        {match.lineup.subs.map((player, index) => {
                          const p = formatPlayer(player)
                          return (
                            <li key={`${p.name}-${index}`}>
                              <PlayerAvatar name={p.name} />
                              <span className="player-index">↳</span>
                              {p.number != null ? `${p.number} - ${p.name}` : p.name}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {match.opponentLineup && (
              <section className="modal-section">
                <h3>
                  <Users size={18} /> Aufstellung Gegner: {match.opponent}
                </h3>
                <div className="lineup">
                  <div>
                    <span className="lineup-label">Startelf</span>
                    <ul className="lineup-list">
                      {match.opponentLineup.start.map((player, index) => (
                        <li key={`${player.name}-${index}`}>
                          <PlayerAvatar name={player.name} />
                          {player.number ? `${player.number} - ${player.name}` : player.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {match.opponentLineup.subs?.length > 0 && (
                    <div>
                      <span className="lineup-label">Ersatzbank</span>
                      <ul className="lineup-list subs">
                        {match.opponentLineup.subs.map((player, index) => (
                          <li key={`${player.name}-${index}`}>
                            <PlayerAvatar name={player.name} />
                            <span className="player-index">↳</span>
                            {player.number ? `${player.number} - ${player.name}` : player.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {match.report &&
              !hasArticle &&
              (match.report.url ? (
                <section className="modal-section">
                  <h3>Presse</h3>
                  <a
                    className="report-link"
                    href={match.report.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <small>{match.report.source}</small>
                      {match.report.title}
                    </span>
                    <ArrowUpRight size={20} />
                  </a>
                </section>
              ) : (
                <section className="modal-section">
                  <h3>Presse</h3>
                  <div className="report-link is-static">
                    <span>
                      <small>{match.report.source}</small>
                      {match.report.title}
                    </span>
                    <FileText size={20} />
                  </div>
                </section>
              ))}

            {match.fussballUrl && (
              <section className="modal-section">
                <h3>Quelle</h3>
                <a
                  className="report-link"
                  href={match.fussballUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>
                    <small>fussball.de</small>
                    Spielverlauf &amp; Aufstellung öffnen
                  </span>
                  <ArrowUpRight size={20} />
                </a>
              </section>
            )}
          </>
        )}

        {hasArticle && tab === 'press' && (
          <section className="modal-section modal-section--press">
            <NewspaperArticle report={match.report} />
          </section>
        )}

        {tab === 'table' && hasTable && (
          <section className="modal-section">
            <h3>Tabelle{matchTable?.matchday ? ` nach Spieltag ${matchTable.matchday}` : ''} · {match.competition}</h3>
            <StandingsTable rows={leagueTable.rows} />
            <p className="table-source">
              Quelle: <a href={leagueTable.sourceUrl} target="_blank" rel="noreferrer">fussball.de</a>
              {leagueTable.matchday && !matchTable?.matchday && <> · Spieltag {leagueTable.matchday}</>}
              {leagueTable.fetchedAt && <> · Stand {new Date(leagueTable.fetchedAt).toLocaleDateString('de-DE')}</>}
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
