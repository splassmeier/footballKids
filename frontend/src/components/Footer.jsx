import { Heart, LogOut, MapPin } from 'lucide-react'
import { club } from '../data/team.js'

export default function Footer({ onLogout }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src={club.logo} alt={`${club.name} Logo`} />
          <div>
            <strong>{club.name}</strong>
            <p>2012/2013 · U15 · {club.colors}</p>
          </div>
        </div>

        <p className="footer-line">
          <MapPin size={15} /> {club.address}
        </p>

        <p className="footer-love">
          Mit <Heart size={14} /> für die Mannschaft · Ergebnisse ohne Gewähr
          {onLogout && (
            <button type="button" className="footer-logout" onClick={onLogout}>
              <LogOut size={13} /> Abmelden
            </button>
          )}
        </p>
      </div>
    </footer>
  )
}
