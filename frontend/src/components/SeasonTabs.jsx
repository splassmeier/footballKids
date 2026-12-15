export default function SeasonTabs({ seasons, activeId, onChange }) {
  return (
    <div className="season-tabs" role="tablist" aria-label="Saison auswählen">
      {seasons.map((season) => {
        const active = season.id === activeId
        return (
          <button
            key={season.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`season-tab ${active ? 'is-active' : ''}`}
            onClick={() => onChange(season.id)}
          >
            <span className="season-age">{season.age}</span>
            <span className="season-label">{season.label}</span>
          </button>
        )
      })}
    </div>
  )
}
