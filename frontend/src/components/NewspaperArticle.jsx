import { ArrowUpRight } from 'lucide-react'

export default function NewspaperArticle({ report }) {
  if (!report) return null

  const { kicker, title, standfirst, author, published, body, lineup, goals, source, url } = report

  return (
    <article className="newspaper">
      <header className="newspaper-masthead">
        <span className="newspaper-rule" />
        <div className="newspaper-brand">Weser-Kurier</div>
        <div className="newspaper-edition">Lokalsport · Landkreis Osterholz</div>
        <span className="newspaper-rule newspaper-rule--double" />
      </header>

      {kicker && <div className="newspaper-kicker">{kicker}</div>}
      <h2 className="newspaper-headline">{title}</h2>
      {standfirst && <p className="newspaper-standfirst">{standfirst}</p>}

      {(author || published) && (
        <div className="newspaper-byline">
          {author && <span>Von {author}</span>}
          {published && <span>{published}</span>}
        </div>
      )}

      {body?.length > 0 && (
        <div className="newspaper-body">
          {body.map((paragraph, index) => (
            <p key={index} className={index === 0 ? 'newspaper-lead' : undefined}>
              {paragraph}
            </p>
          ))}
        </div>
      )}

      {(lineup || goals) && (
        <div className="newspaper-box">
          {lineup && (
            <p>
              <strong>Aufstellung:</strong> {lineup}
            </p>
          )}
          {goals && (
            <p>
              <strong>Tore:</strong> {goals}
            </p>
          )}
        </div>
      )}

      <footer className="newspaper-footer">
        <span>Quelle: {source}</span>
        {url && (
          <a href={url} target="_blank" rel="noreferrer">
            Original öffnen <ArrowUpRight size={15} />
          </a>
        )}
      </footer>
    </article>
  )
}
