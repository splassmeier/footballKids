import { useState } from 'react'
import { ArrowUpRight, FileText, Trophy } from 'lucide-react'
import { honorEntries } from '../data/titles.js'
import { historyEntries } from '../data/history.js'
import HistoryArticleModal from './HistoryArticleModal.jsx'

const TYPE_CLASS = {
  Meister: 'honor-meister',
  Vizemeister: 'honor-vizemeister',
  Pokalsieg: 'honor-pokal',
  Fairplay: 'honor-fairplay',
}

function toModalEntry(entry) {
  const linked = entry.historyId
    ? historyEntries.find((h) => h.id === entry.historyId)
    : null
  if (linked) return linked
  return {
    id: entry.id,
    age: entry.age,
    date: `Saison ${entry.season}`,
    title: entry.title,
    author: entry.author || 'Redaktion',
    text: entry.text || [entry.detail],
    source: entry.source,
    url: entry.url,
  }
}

export default function HonorsTimeline() {
  const [selected, setSelected] = useState(null)

  return (
    <>
      <ol className="history-timeline honors-timeline">
        {honorEntries.map((entry) => (
          <li key={entry.id} className="history-item">
            <div className="history-when">
              <span className="history-age">{entry.age}</span>
              <span className="history-date">Saison {entry.season}</span>
              <span className={`honor-badge ${TYPE_CLASS[entry.type] || ''}`}>{entry.type}</span>
            </div>
            <article className="history-card">
              <h3>
                <Trophy size={18} className="honor-trophy" aria-hidden="true" /> {entry.title}
              </h3>
              <p className="history-summary">{entry.detail}</p>
              <div className="history-actions">
                <button
                  type="button"
                  className="history-read-btn"
                  aria-haspopup="dialog"
                  onClick={() => setSelected(toModalEntry(entry))}
                >
                  <FileText size={14} />
                  Vollansicht
                </button>
                <a className="history-source" href={entry.url} target="_blank" rel="noreferrer">
                  {entry.source}
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {selected && <HistoryArticleModal entry={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
