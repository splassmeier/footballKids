import { useMemo, useState } from 'react'
import { CalendarX2, EyeOff, Trophy } from 'lucide-react'
import MatchCard from './MatchCard.jsx'
import ScorerStats from './ScorerStats.jsx'
import StandingsTable from './StandingsTable.jsx'
import OpponentMatchesModal from './OpponentMatchesModal.jsx'
import { CollapsibleSection } from './SeasonSummary.jsx'
import { canonicalOpponent, computeScorerStats, computeStats, isPlayed, resultOf } from '../utils.js'

function teamTokens(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .split(/[^a-zäöüß0-9]+/)
    .filter(Boolean)
    .filter((token) => token.length > 1 && !/^u\d+$/.test(token) && token !== '9er' && token !== 'zg')
    .sort()
}

function teamMatchesOpponent(team, opponent) {
  const a = teamTokens(team)
  const b = teamTokens(opponent)
  if (!a.length || a.length !== b.length) return false
  return a.every((token, index) => token === b[index] || token.startsWith(b[index]) || b[index].startsWith(token))
}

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

function isDannenbergLoss(match) {
  if (!isPlayed(match)) return false
  if (canonicalOpponent(match.opponent) !== 'TSV Dannenberg') return false
  return resultOf(match) === 'win'
}

export default function MatchList({ season, onOpen, tables = {}, halfTab = 'herbst', onHalfChange, hideLosses = false, onToggleHideLosses, hideDannenbergLosses = false, onToggleHideDannenbergLosses }) {
  const [activeTab, setActiveTab] = useState('all')
  const [hallenTeam, setHallenTeam] = useState('all')
  const [tableOpen, setTableOpen] = useState(false)
  const [tableOpponent, setTableOpponent] = useState(null)

  const halfCutoff = `${parseInt(season.id.slice(0, 4), 10) + 1}-01-01`
  const halfMatches = useMemo(
    () =>
      season.matches.filter((match) =>
        halfTab === 'herbst' ? match.date < halfCutoff : match.date >= halfCutoff,
      ),
    [season, halfTab, halfCutoff],
  )
  const visibleMatches = useMemo(
    () =>
      halfMatches.filter((m) => {
        if (hideLosses && resultOf(m) === 'loss') return false
        if (hideDannenbergLosses && isDannenbergLoss(m)) return false
        return true
      }),
    [halfMatches, hideLosses, hideDannenbergLosses],
  )
  const hiddenLossesCount = halfMatches.filter((m) => resultOf(m) === 'loss').length
  const hiddenDannenbergCount = halfMatches.filter(isDannenbergLoss).length
  const halfCounts = useMemo(
    () => ({
      herbst: season.matches.filter((m) => m.date < halfCutoff).length,
      fruehjahr: season.matches.filter((m) => m.date >= halfCutoff).length,
    }),
    [season, halfCutoff],
  )

  const hallenMatches = visibleMatches.filter((match) => match.competitionType === 'halle')
  const hasU15HallenTeams = hallenMatches.some(
    (match) => match.id.startsWith('u15i-') || match.id.startsWith('u15ii-'),
  )
  const showHallenSubtabs = activeTab === 'halle' && hasU15HallenTeams

  const tabs = useMemo(() => {
    const leagues = new Map()
    const others = new Map()
    for (const match of visibleMatches) {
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
      { key: 'all', label: 'Alle', count: visibleMatches.length },
      ...[...leagues.values()].sort((a, b) => a.first.localeCompare(b.first)),
      ...[...others.values()].sort((a, b) => a.order - b.order),
      {
        key: 'scorers',
        label: 'Torschützen',
        count: computeScorerStats(visibleMatches).tsv.filter((s) => s.goals > 0).length,
      },
    ]
  }, [visibleMatches])

  const matches = useMemo(() => {
    return visibleMatches
      .filter((match) => {
        if (activeTab !== 'all' && tabMeta(match).key !== activeTab) return false
        if (activeTab === 'halle' && hallenTeam === 'u15i') return match.id.startsWith('u15i-')
        if (activeTab === 'halle' && hallenTeam === 'u15ii') return match.id.startsWith('u15ii-')
        return true
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [visibleMatches, activeTab, hallenTeam])

  const leagueComps = [...new Set(season.matches.filter((m) => m.competitionType === 'liga' && m.gf != null).map((m) => m.competition))]
  const availableTables = leagueComps
    .flatMap((comp) => {
      const prefix = `${season.id}__${comp}`
      const suffixRank = (key) =>
        key === prefix ? 0 : key.endsWith('__herbst') ? 1 : key.endsWith('__aufstieg') ? 2 : key.endsWith('__abstieg') ? 3 : 4
      return Object.entries(tables)
        .filter(([key]) => key === prefix || key.startsWith(`${prefix}__`))
        .sort(([a], [b]) => suffixRank(a) - suffixRank(b) || a.localeCompare(b))
        .map(([, table]) => ({ comp, table }))
    })
    .filter((x) => x.table?.rows?.length)

  const visibleTables = availableTables.filter(
    ({ table }) => !table.half || table.half === 'all' || table.half === halfTab,
  )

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
      <div className="match-tabs halbrunden-tabs" role="tablist" aria-label="Saisonhälfte auswählen">
        {[
          { key: 'herbst', label: 'Herbstrunde', count: halfCounts.herbst },
          { key: 'fruehjahr', label: 'Frühjahrsrunde', count: halfCounts.fruehjahr },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={halfTab === tab.key}
            className={`match-tab ${halfTab === tab.key ? 'is-active' : ''}`}
            onClick={() => {
              onHalfChange?.(tab.key)
              setActiveTab('all')
            }}
          >
            {tab.label}
            <span className="match-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={`christian-button ${hideLosses ? 'is-active' : ''}`}
        aria-pressed={hideLosses}
        onClick={() => onToggleHideLosses?.()}
        title={hideLosses ? 'Verlorene Spiele werden verborgen' : 'Verlorene Spiele anzeigen'}
      >
        <EyeOff size={16} />
        Christian Button
        {hiddenLossesCount > 0 && <span className="christian-count">· {hiddenLossesCount}× verborgen</span>}
      </button>

      <div className="match-filter-buttons">
        <button
          type="button"
          className={`dannenberg-button ${hideDannenbergLosses ? 'is-active' : ''}`}
          aria-pressed={hideDannenbergLosses}
          onClick={() => onToggleHideDannenbergLosses?.()}
          title={hideDannenbergLosses ? 'Spiele, in denen Dannenberg verloren hat, werden verborgen' : 'Spiele, in denen Dannenberg verloren hat, anzeigen'}
        >
          <EyeOff size={16} />
          Dannenberg Button
          {hiddenDannenbergCount > 0 && <span className="christian-count">· {hiddenDannenbergCount}× verborgen</span>}
        </button>
      </div>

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

      {visibleTables.length > 0 && (
        <CollapsibleSection
          id={`endtabelle-${season.id}`}
          className="endtabelle-section"
          title={visibleTables.length === 1 ? `Endtabelle · ${visibleTables[0].table.label || visibleTables[0].comp}` : 'Endtabelle'}
          icon={<Trophy size={16} />}
          open={tableOpen}
          onToggle={() => setTableOpen((value) => !value)}
        >
          {visibleTables.map(({ comp, table }) => (
            <div key={table.sourceUrl || comp} className="standings-wrap">
              {visibleTables.length > 1 && <div className="standings-comp">{table.label || comp}</div>}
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

      {activeTab === 'scorers' ? (
        <div className="scorer-tab-wrap">
          <ScorerStats matches={visibleMatches} />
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

      {tableOpponent && tableOpponentMatches.length > 0 && (
        <OpponentMatchesModal
          opponent={tableOpponentMatches[0].opponent}
          row={tableOpponentRow}
          matches={tableOpponentMatches}
          onClose={() => setTableOpponent(null)}
          onOpenMatch={(match) => {
            setTableOpponent(null)
            onOpen(match)
          }}
        />
      )}
    </div>
  )
}
