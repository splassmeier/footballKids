import { useMemo } from 'react'
import { Goal, Shield } from 'lucide-react'
import { computeScorerStats } from '../utils.js'
import PlayerAvatar from './PlayerAvatar.jsx'

function ScorerList({ scorers, emptyText, showAssists = false }) {
  if (!scorers.length) return <p className="detail-muted">{emptyText}</p>
  return (
    <ol className="scorer-list">
      {scorers.map((scorer, index) => (
        <li key={scorer.name}>
          <span className="scorer-rank">{index + 1}</span>
          <PlayerAvatar name={scorer.name} />
          <span className="scorer-name">
            {scorer.name}
            {showAssists && scorer.assists > 0 && (
              <small className="scorer-assists"> · {scorer.assists} Vorlage{scorer.assists > 1 ? 'n' : ''}</small>
            )}
            <small className="scorer-assists"> · in {scorer.matches} Spiel{scorer.matches > 1 ? 'en' : ''}</small>
          </span>
          <span className="scorer-goals">{scorer.goals}</span>
        </li>
      ))}
    </ol>
  )
}

export default function ScorerStats({ matches, opponentName }) {
  const stats = useMemo(() => computeScorerStats(matches), [matches])

  return (
    <div className="scorer-stats">
      <p className="scorer-stats-summary">
        {stats.goalsFor}:{stats.goalsAgainst} Tore aus {stats.played} Spielen
        {stats.withEvents > 0 && stats.withEvents < stats.played
          ? ` · Torschützen-Daten aus ${stats.withEvents} Spielen mit Spielverlauf`
          : ''}
      </p>

      <div className={`scorer-stats-grid ${opponentName ? '' : 'is-single'}`}>
        <div className="detail-card">
          <h3>
            <Goal size={16} /> TSV St. Jürgen
          </h3>
          <ScorerList
            scorers={stats.tsv}
            showAssists
            emptyText="Keine Torschützen-Daten in diesen Spielen hinterlegt."
          />
          {(stats.ownGoalsFor > 0 || stats.unattributedFor > 0) && (
            <p className="detail-muted">
              {stats.ownGoalsFor > 0 && <>Davon {stats.ownGoalsFor} Eigentor(e) des Gegners. </>}
              {stats.unattributedFor > 0 && <>Weitere {stats.unattributedFor} Tore ohne namentliche Zuordnung.</>}
            </p>
          )}
        </div>

        {opponentName && (
          <div className="detail-card">
            <h3>
              <Shield size={16} /> {opponentName}
            </h3>
            <ScorerList
              scorers={stats.opp}
              emptyText="Keine Torschützen-Daten des Gegners in diesen Spielen hinterlegt."
            />
            {(stats.ownGoalsAgainst > 0 || stats.unattributedAgainst > 0) && (
              <p className="detail-muted">
                {stats.ownGoalsAgainst > 0 && <>Davon {stats.ownGoalsAgainst} Eigentor(e) des TSV. </>}
                {stats.unattributedAgainst > 0 && (
                  <>Weitere {stats.unattributedAgainst} Tore ohne namentliche Zuordnung.</>
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
