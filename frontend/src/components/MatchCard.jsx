import { ChevronRight, FileText, MapPin } from 'lucide-react'
import { formatShortDate, resultLabel, resultOf } from '../utils.js'

export default function MatchCard({ match, onOpen }) {
  const result = resultOf(match)
  const pending = result === 'pending'

  return (
    <button type="button" className={`match-card result-${result}`} onClick={() => onOpen(match)}>
      <div className="match-date">
        <span className="match-day">{formatShortDate(match.date)}</span>
        <span className="match-time">{match.time}</span>
      </div>

      <div className="match-main">
        <div className="match-teams">
          <span className="team-name tsv">TSV St. Jürgen</span>
          <span className="team-vs">vs</span>
          <span className="team-name">{match.opponent}</span>
        </div>
        <div className="match-meta">
          <span className={`venue-tag ${match.home ? 'home' : 'away'}`}>
            {match.home ? 'Heim' : 'Auswärts'}
          </span>
          <span className="competition-tag">{match.competition}</span>
          <span className="venue-place">
            <MapPin size={13} /> {match.venue}
          </span>
          {match.report && (
            <span className="report-tag">
              <FileText size={13} /> Bericht
            </span>
          )}
        </div>
      </div>

      <div className="match-score">
        <span className="score">{pending ? '–:–' : `${match.gf}:${match.ga}`}</span>
        <span className={`result-badge badge-${result}`}>{resultLabel(result)}</span>
      </div>

      <ChevronRight className="match-chevron" size={20} />
    </button>
  )
}
