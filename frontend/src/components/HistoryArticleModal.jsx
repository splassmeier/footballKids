import { useEffect } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

export default function HistoryArticleModal({ entry, onClose }) {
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

  if (!entry) return null

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal history-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Artikel: ${entry.title}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Schließen">
          <X size={20} />
        </button>

        <article className="newspaper history-article">
          <header className="newspaper-masthead">
            <span className="newspaper-rule" />
            <div className="newspaper-brand">TSV Aktuell</div>
            <div className="newspaper-edition">
              Vereinszeitung des TSV St. Jürgen · {entry.age} · {entry.date}
            </div>
            <span className="newspaper-rule newspaper-rule--double" />
          </header>

          <div className="newspaper-kicker">{entry.age} · 2012/2013</div>
          <h2 className="newspaper-headline">{entry.title}</h2>

          <div className="newspaper-byline">
            <span>Von {entry.author}</span>
            <span>{entry.source}</span>
          </div>

          <div className="history-article-body">
            {entry.text.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'newspaper-lead' : undefined}>
                {paragraph}
              </p>
            ))}
          </div>

          <footer className="newspaper-footer">
            <span>Quelle: {entry.source}</span>
            <a href={entry.url} target="_blank" rel="noreferrer">
              Original in der Vereinszeitung (PDF) öffnen <ArrowUpRight size={15} />
            </a>
          </footer>
        </article>
      </div>
    </div>
  )
}
