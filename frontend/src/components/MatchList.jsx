import { useMemo, useState } from 'react'
import { CalendarX2 } from 'lucide-react'
import MatchCard from './MatchCard.jsx'
import ScorerStats from './ScorerStats.jsx'
import { computeScorerStats } from '../utils.js'

function tabMeta(match) {
  switch (match.competitionType) {
    case 'liga':
      return { key: match.competition, label: match.competition, kind: 'liga', order: 1 }
    case 'freundschaft':
      return { key: 'freundschaft', label: 'Freundschaftsspiele', kind: 'other', order: 2 }
    case 'turnier':
      return { key: 'turniere', label: 'Turniere', kind: 'other', order: 3 }
    case 'pokal':
      return { key: 'pokal', label: 'Pokal', kind: 'other', order: 4 }
    case 'halle':
      return { key: 'halle', label: 'Hallenmeisterschaft', kind: 'other', order: 5 }
    default:
      return { key: 'sonstige', label: 'Sonstige', kind: 'other', order: 6 }
  }
}

export default function MatchList({ season, onOpen }) {
  const [activeTab, setActiveTab] = useState('all')
  const [hallenTeam, setHallenTeam] = useState('all')

  const hallenMatches = season.matches.filter((match) => match.competitionType === 'halle')
  const hasU15HallenTeams = hallenMatches.some(
    (match) => match.id.startsWith('u15i-') || match.id.startsWith('u15ii-'),
  )
  const showHallenSubtabs = activeTab === 'halle' && hasU15HallenTeams

  const tabs = useMemo(() => {
    const leagues = new Map()
    const others = new Map()
    for (const match of season.matches) {
      const meta = tabMeta(match)
      if (meta.kind === 'liga') {
        if (!leagues.has(meta.key)) {
          leagues.set(meta.key, { key: meta.key, label: meta.label, count: 0, first: match.date })
        }
        leagues.get(meta.key).count += 1
        if (match.date < leagues.get(meta.key).first) leagues.get(meta.key).first = match.date
      } else {
        if (!others.has(meta.key)) {
          others.set(meta.key, { key: meta.key, label: meta.label, count: 0, order: meta.order })
        }
        others.get(meta.key).count += 1
      }
    }
    return [
      { key: 'all', label: 'Alle', count: season.matches.length },
      ...[...leagues.values()].sort((a, b) => a.first.localeCompare(b.first)),
      ...[...others.values()].sort((a, b) => a.order - b.order),
      {
        key: 'scorers',
        label: 'Torschützen',
        count: computeScorerStats(season.matches).tsv.filter((s) => s.goals > 0).length,
      },
    ]
  }, [season])

  const matches = useMemo(() => {
    return season.matches
      .filter((match) => {
        if (activeTab !== 'all' && tabMeta(match).key !== activeTab) return false
        if (activeTab === 'halle' && hallenTeam === 'u15i') return match.id.startsWith('u15i-')
        if (activeTab === 'halle' && hallenTeam === 'u15ii') return match.id.startsWith('u15ii-')
        return true
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [season, activeTab, hallenTeam])

  if (season.matches.length === 0) {
    return (
      <div className="empty-state">
        <CalendarX2 size={34} />
        <h3>Archiv-Saison</h3>
        <p>
          Für {season.age} {season.label} liegen keine vollständigen Einzelergebnisse vor.
          Die Saison bleibt als Titel in der Vereinsgeschichte.
        </p>
      </div>
    )
  }

  return (
    <div className="match-list-wrap">
      <div className="match-tabs match-filter-pills" role="tablist" aria-label="Wettbewerbe auswählen">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`match-tab ${activeTab === tab.key ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span className="match-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {showHallenSubtabs && (
        <div className="match-tabs match-filter-pills halle-subtabs" role="tablist" aria-label="Hallen-Team auswählen">
          {[
            { key: 'all', label: 'Alle', count: hallenMatches.length },
            { key: 'u15i', label: 'U15 I', count: hallenMatches.filter((m) => m.id.startsWith('u15i-')).length },
            { key: 'u15ii', label: 'U15 II', count: hallenMatches.filter((m) => m.id.startsWith('u15ii-')).length },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={hallenTeam === tab.key}
              className={`match-tab ${hallenTeam === tab.key ? 'is-active' : ''}`}
              onClick={() => setHallenTeam(tab.key)}
            >
              {tab.label}
              <span className="match-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'scorers' ? (
        <div className="scorer-tab-wrap">
          <ScorerStats matches={season.matches} />
        </div>
      ) : matches.length === 0 ? (
        <div className="empty-state compact">
          <p>Keine Spiele in diesem Wettbewerb.</p>
        </div>
      ) : (
        <div className="match-grid">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  )
}
