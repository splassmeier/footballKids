import { MapPin, Shield, Sparkles } from 'lucide-react'
import { club } from '../data/team.js'

const TAB_COPY = {
  saisonspiele: {
    eyebrow: 'Vom ersten Pass bis zur Landesliga',
    title: (
      <>
        Unsere Reise
        <span>U10 → U15</span>
      </>
    ),
    text: 'Sechs Jahre, eine Mannschaft. Alle Spiele, Ergebnisse und Geschichten des Jahrgangs 2012/2013 – von der Kreisliga bis in die Landesliga.',
  },
  gegner: {
    eyebrow: 'Gesamtstatistik',
    title: (
      <>
        Alle Gegner
        <span>im Überblick</span>
      </>
    ),
    text: 'Gegen wen hat der Jahrgang 2012/2013 am häufigsten gespielt – und wie oft gewonnen? Die Bilanz pro Gegner über alle Saisons.',
  },
  historie: {
    eyebrow: 'Historie',
    title: (
      <>
        Unser Team
        <span>in der Vereinszeitung</span>
      </>
    ),
    text: 'Von der U10 bis zur U15: Was die TSV Aktuell über unseren Jahrgang berichtet hat — mit Artikeln von Jan Horstmann und Birger Hufe.',
  },
  titel: {
    eyebrow: 'Titel & Erfolge',
    title: (
      <>
        Meister und
        <span>Vizemeister</span>
      </>
    ),
    text: 'Vom ersten Staffelsieg bis zur Landesliga-Vizemeisterschaft: Alle Titel unseres Jahrgangs in chronologischer Reihenfolge.',
  },
  team: {
    eyebrow: 'Unsere Mannschaft',
    title: (
      <>
        Ein Jahrgang. Ein Weg.
        <span>Eine Geschichte.</span>
      </>
    ),
    text: 'Nicht, weil sie älter ist. Sondern weil sie zusammengewachsen ist — vom ersten Pass in der Ballschule bis in die Landesliga.',
  },
}

export default function Hero({ activeTab = 'saisonspiele' }) {
  const copy = TAB_COPY[activeTab] || TAB_COPY.saisonspiele

  return (
    <section className="hero hero-compact" id="top">
      <div className="hero-media" style={{ backgroundImage: `url(${club.photo})` }} />
      <div className="hero-overlay" />
      <div className="container hero-content">
        <span className="eyebrow">
          <Sparkles size={15} /> {copy.eyebrow}
        </span>
        <h1>{copy.title}</h1>
        <p>{copy.text}</p>

        <div className="hero-chips">
          <span>
            <Shield size={16} /> {club.colors}
          </span>
          <span>
            <MapPin size={16} /> {club.town}
          </span>
          <span>
            <Sparkles size={16} /> Gegründet {club.founded}
          </span>
        </div>
      </div>
      <div className="hero-fade" />
    </section>
  )
}
