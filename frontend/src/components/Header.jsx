import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { club } from '../data/team.js'

const links = [
  { key: 'saisonspiele', href: '#saison', label: 'Saison & Spiele' },
  { key: 'statistik', href: '#statistik', label: 'Statistik' },
  { key: 'historie', href: '#historie', label: 'Historie' },
  { key: 'titel', href: '#titel', label: 'Titel' },
  { key: 'team', href: '#team', label: 'Team' },
]

export default function Header({ activeTab, onSelectTab }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#top">
          <img src={club.logo} alt={`${club.name} Logo`} />
          <span className="brand-text">
            <strong>{club.name}</strong>
            <small>2012/2013 · U15</small>
          </span>
        </a>

        <nav className={`main-nav ${open ? 'is-open' : ''}`} role="tablist" aria-label="Bereiche">
          {links.map((link) => (
            <a
              key={link.key}
              href={link.href}
              role="tab"
              aria-selected={activeTab === link.key}
              className={activeTab === link.key ? 'is-active' : undefined}
              onClick={(event) => {
                event.preventDefault()
                onSelectTab?.(link.key)
                setOpen(false)
              }}
            >
              {link.label}
            </a>
          ))}
          <a className="nav-cta" href={club.site} target="_blank" rel="noreferrer">
            Verein
          </a>
        </nav>

        <button
          className="nav-toggle"
          type="button"
          aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  )
}
