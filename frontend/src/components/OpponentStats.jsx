import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { canonicalOpponent, computeOpponentStats, formatShortDate, isPlayed } from '../utils.js'
import OpponentMatchesModal from './OpponentMatchesModal.jsx'

const COLUMNS = [
  { key: 'opponent', label: 'Gegner', className: 'opp-team' },
  { key: 'played', label: 'Spiele', short: 'Sp' },
  { key: 'wins', label: 'Siege', short: 'S' },
  { key: 'draws', label: 'Unentschieden', short: 'U' },
  { key: 'losses', label: 'Niederlagen', short: 'N' },
  { key: 'gf', label: 'Tore', className: 'opp-goals' },
  { key: 'diff', label: 'Diff.' },
  { key: 'points', label: 'Punkte', short: 'Pkt', className: 'opp-points' },
  { key: 'winRate', label: 'Siege %' },
]

function splitLabel(stats) {
  return `${stats.wins}S ${stats.draws}U ${stats.losses}N`
}

export default function OpponentStats({ seasons, onOpenMatch }) {
  const [seasonFilter, setSeasonFilter] = useState('all')
  const filteredSeasons = useMemo(
    () => (seasonFilter === 'all' ? seasons : seasons.filter((s) => s.id === seasonFilter)),
    [seasons, seasonFilter],
  )
  const rows = useMemo(() => computeOpponentStats(filteredSeasons), [filteredSeasons])
  const [sort, setSort] = useState({ key: 'played', dir: -1 })
  const [selectedOpponent, setSelectedOpponent] = useState(null)

  const matchesByOpponent = useMemo(() => {
    const map = new Map()
    for (const season of filteredSeasons) {
      for (const match of season.matches) {
        if (!isPlayed(match)) continue
        const opponent = canonicalOpponent(match.opponent)
        if (!map.has(opponent)) map.set(opponent, [])
        map.get(opponent).push({ ...match, seasonId: season.id, seasonLabel: season.label, seasonAge: season.age })
      }
    }
    return map
  }, [filteredSeasons])

  const selectedRow = selectedOpponent ? rows.find((row) => row.opponent === selectedOpponent) : null

  const totals = useMemo(
    () =>
      rows.reduce(
        (sum, row) => ({
          played: sum.played + row.played,
          wins: sum.wins + row.wins,
          draws: sum.draws + row.draws,
          losses: sum.losses + row.losses,
          gf: sum.gf + row.gf,
          ga: sum.ga + row.ga,
          diff: sum.diff + row.diff,
          points: sum.points + row.points,
        }),
        { played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, diff: 0, points: 0 },
      ),
    [rows],
  )

  const sortedRows = useMemo(() => {
    const { key, dir } = sort
    return [...rows].sort((a, b) => {
      let cmp = 0
      if (key === 'opponent') cmp = a.opponent.localeCompare(b.opponent, 'de')
      else if (key === 'gf') cmp = a.gf - b.gf || a.diff - b.diff
      else cmp = a[key] - b[key]
      if (cmp === 0) cmp = a.opponent.localeCompare(b.opponent, 'de')
      return cmp * dir
    })
  }, [rows, sort])

  const toggleSort = (key) =>
    setSort((current) =>
      current.key === key ? { key, dir: -current.dir } : { key, dir: key === 'opponent' ? 1 : -1 },
    )

  if (!rows.length) return null

  return (
    <div className="opponent-stats-card">
      <div className="opponent-toolbar">
        <p className="opponent-summary">
          {rows.length} Gegner · {totals.played} Spiele · {totals.wins} Siege, {totals.draws}{' '}
          Unentschieden, {totals.losses} Niederlagen · {totals.gf}:{totals.ga} Tore
        </p>
        <div className="filter-field">
          <label htmlFor="opponent-season-select">Jahr</label>
          <select
            id="opponent-season-select"
            className="filter-select"
            value={seasonFilter}
            aria-label="Jahr auswählen"
            onChange={(event) => setSeasonFilter(event.target.value)}
          >
            <option value="all">Alle Jahre</option>
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {season.label} ({season.age})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="opponent-table-wrap">
        <table className="opponent-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key
                return (
                  <th
                    key={col.key}
                    className={col.className || ''}
                    aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                    title={col.label}
                  >
                    <button type="button" className="sort-btn" onClick={() => toggleSort(col.key)}>
                      {col.short || col.label}
                      {active ? (
                        sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="sort-idle" />
                      )}
                    </button>
                  </th>
                )
              })}
              <th title="Heimspiele (Siege-Unentschieden-Niederlagen)">Heim</th>
              <th title="Auswärtsspiele (Siege-Unentschieden-Niederlagen)">Auswärts</th>
              <th>Letzte Begegnung</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row) => (
              <tr key={row.opponent}>
                <td className="opp-team" title={`Saisons: ${row.seasons.join(', ')}`}>
                  <button
                    type="button"
                    className="opponent-link"
                    aria-haspopup="dialog"
                    title={`Alle Spiele gegen ${row.opponent} anzeigen`}
                    onClick={() => setSelectedOpponent(row.opponent)}
                  >
                    {row.opponent}
                  </button>
                </td>
                <td>{row.played}</td>
                <td>{row.wins}</td>
                <td>{row.draws}</td>
                <td>{row.losses}</td>
                <td className="opp-goals">
                  {row.gf}:{row.ga}
                </td>
                <td className={row.diff > 0 ? 'pos' : row.diff < 0 ? 'neg' : ''}>
                  {row.diff > 0 ? `+${row.diff}` : row.diff}
                </td>
                <td className="opp-points">{row.points}</td>
                <td>{`${Math.round(row.winRate)}%`}</td>
                <td className="opp-split">{splitLabel(row.home)}</td>
                <td className="opp-split">{splitLabel(row.away)}</td>
                <td className="opp-last">
                  {row.lastMatch
                    ? `${formatShortDate(row.lastMatch.date)} · ${
                        row.lastMatch.home
                          ? `${row.lastMatch.gf}:${row.lastMatch.ga}`
                          : `${row.lastMatch.ga}:${row.lastMatch.gf}`
                      } (${row.lastMatch.home ? 'H' : 'A'})`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="opp-team">Gesamt</td>
              <td>{totals.played}</td>
              <td>{totals.wins}</td>
              <td>{totals.draws}</td>
              <td>{totals.losses}</td>
              <td className="opp-goals">
                {totals.gf}:{totals.ga}
              </td>
              <td className={totals.diff > 0 ? 'pos' : totals.diff < 0 ? 'neg' : ''}>
                {totals.diff > 0 ? `+${totals.diff}` : totals.diff}
              </td>
              <td className="opp-points">{totals.points}</td>
              <td>{`${Math.round(totals.played ? (totals.wins / totals.played) * 100 : 0)}%`}</td>
              <td colSpan={3} className="opp-split">
                Siegequote über {totals.played} Spiele
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="opponent-note">
        Alle gespielten Partien (Liga, Pokal, Freundschafts- und Turnierspiele). Punkte nach
        3-1-0-Regelung. Letzte Begegnung als Heim:Gast-Ergebnis, (H) = Heim, (A) = Auswärts. Ein Klick
        auf einen Gegner öffnet alle Spiele gegen ihn.
      </p>

      {selectedRow && (
        <OpponentMatchesModal
          opponent={selectedRow.opponent}
          row={selectedRow}
          matches={matchesByOpponent.get(selectedRow.opponent) || []}
          onClose={() => setSelectedOpponent(null)}
          onOpenMatch={
            onOpenMatch
              ? (match) => {
                  setSelectedOpponent(null)
                  onOpenMatch(match)
                }
              : undefined
          }
        />
      )}
    </div>
  )
}
