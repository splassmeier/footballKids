export default function StandingsTable({ rows, highlight = 'TSV St. Jürgen', compact = false, onTeamOpen, isLinkable }) {
  if (!rows?.length) return null
  return (
    <div className={`standings ${compact ? 'is-compact' : ''}`}>
      <table className="standings-table">
        <thead>
          <tr>
            <th className="st-rank">#</th>
            <th className="st-team">Mannschaft</th>
            <th>Sp</th>
            <th>S</th>
            <th>U</th>
            <th>N</th>
            <th className="st-goals">Tore</th>
            <th>Diff</th>
            <th className="st-points">Pkt</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isTsv = r.team === highlight || r.team.startsWith(highlight)
            const linkable = Boolean(onTeamOpen && !isTsv && (!isLinkable || isLinkable(r.team)))
            return (
              <tr key={r.team} className={isTsv ? 'is-tsv' : ''}>
                <td className="st-rank">{r.rank}</td>
                <td className="st-team">
                  {linkable ? (
                    <button
                      type="button"
                      className="opponent-link"
                      aria-haspopup="dialog"
                      title={`Alle Spiele gegen ${r.team} anzeigen`}
                      onClick={() => onTeamOpen(r.team)}
                    >
                      {r.team}
                    </button>
                  ) : (
                    r.team
                  )}
                </td>
                <td>{r.played}</td>
                <td>{r.wins}</td>
                <td>{r.draws}</td>
                <td>{r.losses}</td>
                <td className="st-goals">{r.gf}:{r.ga}</td>
                <td className={r.diff > 0 ? 'pos' : r.diff < 0 ? 'neg' : ''}>{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
                <td className="st-points">{r.points}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
