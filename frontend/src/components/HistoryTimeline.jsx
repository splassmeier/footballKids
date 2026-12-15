import { useState } from 'react'
import { ArrowUpRight, BookOpen, FileText } from 'lucide-react'
import { historyEntries } from '../data/history.js'
import HistoryArticleModal from './HistoryArticleModal.jsx'

export default function HistoryTimeline() {
  const [selected, setSelected] = useState(null)

  return (
    <>
      <ol className="history-timeline">
        {historyEntries.map((entry) => (
          <li key={entry.id} className="history-item">
            <div className="history-when">
              <span className="history-age">{entry.age}</span>
              <span className="history-date">{entry.date}</span>
            </div>
            <article className="history-card">
              <h3>{entry.title}</h3>
              <p className="history-author">Von {entry.author}</p>
              <p className="history-summary">{entry.summary}</p>
              <div className="history-actions">
                <button
                  type="button"
                  className="history-read-btn"
                  aria-haspopup="dialog"
                  onClick={() => setSelected(entry)}
                >
                  <FileText size={14} />
                  Volltext lesen
                </button>
                <a className="history-source" href={entry.url} target="_blank" rel="noreferrer">
                  <BookOpen size={14} />
                  {entry.source} (PDF)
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
