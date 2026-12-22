import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import SeasonTabs from './components/SeasonTabs.jsx'
import SeasonSummary, { SeasonHeading } from './components/SeasonSummary.jsx'
import MatchList from './components/MatchList.jsx'
import PlayerModal from './components/PlayerModal.jsx'
import OpponentStats from './components/OpponentStats.jsx'
import GoalStats from './components/GoalStats.jsx'
import HistoryTimeline from './components/HistoryTimeline.jsx'
import HonorsTimeline from './components/HonorsTimeline.jsx'
import MatchModal from './components/MatchModal.jsx'
import Footer from './components/Footer.jsx'
import LoginPage from './components/LoginPage.jsx'
import PlayerAvatar from './components/PlayerAvatar.jsx'
import { club, seasons } from './data/team.js'
import tablesData from './data/tables.js'
import matchTablesData from './data/match-tables.js'
import { squadPlayers } from './data/players.js'
import { historyEntries } from './data/history.js'
import { honorEntries } from './data/titles.js'

const HASH_TO_TAB = {
  '#inhalt': 'saisonspiele',
  '#saisonspiele': 'saisonspiele',
  '#saison': 'saisonspiele',
  '#spiele': 'saisonspiele',
  '#gegner': 'statistik',
  '#statistik': 'statistik',
  '#historie': 'historie',
  '#titel': 'titel',
  '#kader': 'team',
  '#team': 'team',
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem('tsv-auth') === 'ok')
  const [activeSeasonId, setActiveSeasonId] = useState(seasons[0].id)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [selectedMatchSeason, setSelectedMatchSeason] = useState(null)
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [tables, setTables] = useState({})
  const [matchTables, setMatchTables] = useState({})

  const [mainTab, setMainTab] = useState('saisonspiele')
  const [statsTab, setStatsTab] = useState('spiel')
  const [halfTab, setHalfTab] = useState('herbst')
  const [hideLosses, setHideLosses] = useState(false)
  const [hideDannenbergLosses, setHideDannenbergLosses] = useState(false)

  useEffect(() => {
    const syncFromHash = () => {
      const tab = HASH_TO_TAB[window.location.hash]
      if (!tab) return
      setMainTab(tab)
      requestAnimationFrame(() =>
        document.getElementById('inhalt')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      )
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const selectMainTab = (key) => {
    setMainTab(key)
    window.history.replaceState(null, '', `#${key}`)
  }

  useEffect(() => {
    if (!authenticated) return
    setTables(tablesData?.tables ?? {})
    setMatchTables(matchTablesData?.matches ?? {})
  }, [authenticated])

  const login = () => {
    sessionStorage.setItem('tsv-auth', 'ok')
    setAuthenticated(true)
  }

  const logout = () => {
    sessionStorage.removeItem('tsv-auth')
    setAuthenticated(false)
    setTables({})
    setMatchTables({})
  }

  if (!authenticated) {
    return <LoginPage onLogin={login} />
  }

  const activeSeason = seasons.find((season) => season.id === activeSeasonId) ?? seasons[0]

  const openMatch = (match, season = activeSeason) => {
    setSelectedMatch(match)
    setSelectedMatchSeason(season)
  }

  return (
    <div className="app">
      <Header
        activeTab={mainTab}
        onSelectTab={(key) => {
          selectMainTab(key)
          document.getElementById('inhalt')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }}
      />
      <Hero activeTab={mainTab} />

      <main>
        <section className="container section" id="inhalt">
          {mainTab === 'saisonspiele' && (
            <div role="tabpanel" aria-label="Saison und Spiele">
              <div className="section-head">
                <span className="section-kicker">Saisonübersicht</span>
                <h2>Sechs Jahre, eine Mannschaft</h2>
                <p>
                  Wähle eine Saison und sieh dir Bilanz, Form und alle Spiele an.
                  Ein Klick auf ein Spiel öffnet Verlauf, Aufstellung und Presse.
                </p>
              </div>

              <SeasonTabs
                seasons={seasons}
                activeId={activeSeasonId}
                onChange={(id) => {
                  setActiveSeasonId(id)
                  setSelectedMatch(null)
                  setSelectedMatchSeason(null)
                  setHalfTab('herbst')
                }}
              />

              <SeasonHeading season={activeSeason} />

              <div className="section-head compact spiele-head">
                <span className="section-kicker">Spiele</span>
                <h2>Alle Partien im Überblick</h2>
              </div>

              <MatchList
                key={activeSeason.id}
                season={activeSeason}
                tables={tables}
                halfTab={halfTab}
                onHalfChange={setHalfTab}
                hideLosses={hideLosses}
                onToggleHideLosses={() => setHideLosses((v) => !v)}
                hideDannenbergLosses={hideDannenbergLosses}
                onToggleHideDannenbergLosses={() => setHideDannenbergLosses((v) => !v)}
                onOpen={(match) => openMatch(match, activeSeason)}
              />

              <div className="section-head compact spiele-head">
                <span className="section-kicker">Statistik</span>
                <h2>Bilanz, Form und Highlights</h2>
              </div>

              <SeasonSummary season={activeSeason} />
            </div>
          )}

          {mainTab === 'statistik' && (
            <div role="tabpanel" aria-label="Statistik">
              <div className="section-head compact">
                <span className="section-kicker">Gesamtstatistik</span>
                <h2>Statistik im Überblick</h2>
                <p>
                  Alle Zahlen zum Jahrgang 2012/2013: von der Spielbilanz pro Gegner über
                  Tore, Torschützen und Rekorde — filterbar nach Jahr, Wettbewerb und Spielort.
                </p>
              </div>

              <div className="match-tabs statistik-subtabs" role="tablist" aria-label="Statistik-Bereiche">
                <button
                  type="button"
                  role="tab"
                  aria-selected={statsTab === 'spiel'}
                  className={`match-tab ${statsTab === 'spiel' ? 'is-active' : ''}`}
                  onClick={() => setStatsTab('spiel')}
                >
                  Spielstatistik
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={statsTab === 'tor'}
                  className={`match-tab ${statsTab === 'tor' ? 'is-active' : ''}`}
                  onClick={() => setStatsTab('tor')}
                >
                  Torstatistik
                </button>
              </div>

              {statsTab === 'spiel' ? (
                <OpponentStats
                  seasons={seasons}
                  onOpenMatch={(match) =>
                    openMatch(match, seasons.find((season) => season.id === match.seasonId) ?? activeSeason)
                  }
                />
              ) : (
                <GoalStats
                  seasons={seasons}
                  onOpenMatch={(match) =>
                    openMatch(match, seasons.find((season) => season.id === match.seasonId) ?? activeSeason)
                  }
                />
              )}
            </div>
          )}

          {mainTab === 'historie' && (
            <div role="tabpanel" aria-label="Historie">
              <div className="section-head compact">
                <span className="section-kicker">Historie</span>
                <h2>Unser Team in der Vereinszeitung</h2>
                <p>
                  Von der U10 bis zur U15: Was die TSV Aktuell über unseren Jahrgang 2012/2013
                  berichtet hat — mit Artikeln von Jan Horstmann und Birger Hufe. Der
                  Button „Volltext lesen“ öffnet den kompletten Artikel.
                </p>
              </div>
              <HistoryTimeline />
            </div>
          )}

          {mainTab === 'titel' && (
            <div role="tabpanel" aria-label="Titelliste">
              <div className="section-head compact">
                <span className="section-kicker">Titel &amp; Erfolge</span>
                <h2>Meistertitel und Vizemeistertitel</h2>
                <p>
                  Von der U10 bis zur U15: Alle Titel, Vizetitel und weiteren Erfolge
                  unseres Jahrgangs in chronologischer Reihenfolge — vom ersten
                  Staffelsieg bis zur Landesliga-Vizemeisterschaft.
                </p>
              </div>
              <HonorsTimeline />
            </div>
          )}

          {mainTab === 'team' && (
            <div role="tabpanel" aria-label="Team">
              <div className="team-hero-card">
                <div className="team-hero-media">
                  <img src={club.photo} alt="Mannschaftsfoto der U15 des TSV St. Jürgen" />
                </div>
                <div className="team-hero-text">
                  <span className="section-kicker">Unsere Mannschaft</span>
                  <h2>Ein Jahrgang. Ein Weg. Eine Geschichte.</h2>
                  <p>
                    Manche Teams werden gebaut. Dieses hier ist gewachsen. 2016, in der
                    Ballschule auf dem Kleinmoor, trafen sich ein paar Jungs mit einem Ball
                    und viel zu großen Träumen. Zwei Jahre später übernahmen Birger Hufe und
                    Jan Horstmann — der Kern blieb, die Ansprüche wuchsen.
                  </p>
                  <p>
                    Kreismeister, Supercup-Sieger, Hallenkönige, Sparkassen-Cup-Gewinner:
                    Der Jahrgang 2012/2013 sammelte Titel wie andere ihre Sticker — und wurde
                    dabei immer mehr zu einer Einheit. Sechs Spieler schafften es in die
                    Kreisauswahl, einer davon, Jascha Horstmann, sogar an den
                    DFB-Stützpunkt. Heute spielt diese Mannschaft in der Landesliga.
                    Nicht, weil sie älter ist. Sondern weil sie zusammengewachsen ist.
                  </p>
                  <div className="team-facts">
                    <div>
                      <strong>2016</strong>
                      <span>Ballschule startet</span>
                    </div>
                    <div>
                      <strong>2018</strong>
                      <span>Hufe &amp; Horstmann übernehmen</span>
                    </div>
                    <div>
                      <strong>2012</strong>
                      <span>Jahrgang</span>
                    </div>
                    <div>
                      <strong>U15</strong>
                      <span>Landesliga heute</span>
                    </div>
                  </div>
                  <a className="text-link" href={club.site} target="_blank" rel="noreferrer">
                    Zur Jugendseite des Vereins
                  </a>
                </div>
              </div>

              <h3 className="team-section-title">Trainerteam</h3>
              <div className="team-trainers">
                <span className="trainer-chip"><strong>Jan Horstmann</strong> Trainer</span>
                <span className="trainer-chip"><strong>Julian Wegeleben</strong> Co-Trainer</span>
                <span className="trainer-chip"><strong>Christian Haltermann</strong> Co-Trainer</span>
                <span className="trainer-chip"><strong>Sven Kuhn</strong> Teammanager</span>
                <span className="trainer-chip"><strong>Sabine Sohn</strong> Athletiktrainerin</span>
                <span className="trainer-chip"><strong>Birger Hufe</strong> Langzeit-Trainer bis 2025</span>
              </div>

              <h3 className="team-section-title">Der Kader</h3>
              <p className="info-tab-intro">
                Foto von fussball.de, wo eines hinterlegt ist – sonst ein Platzhalter
                mit den Initialen des Spielers.
              </p>
              <div className="squad-grid">
                {squadPlayers().map((player) => (
                  <button
                    type="button"
                    className="squad-card"
                    key={player.name}
                    onClick={() => setSelectedPlayer(player)}
                    aria-label={`Profil von ${player.name} anzeigen`}
                  >
                    <PlayerAvatar name={player.name} className="player-avatar--lg" />
                    <span className="squad-number">Nr. {player.number}</span>
                    <strong>{player.name}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

      </main>

      <Footer onLogout={logout} />

      {selectedPlayer && (
        <PlayerModal
          player={selectedPlayer}
          seasons={seasons}
          onClose={() => setSelectedPlayer(null)}
        />
      )}

      {selectedMatch && (
        <MatchModal
          match={selectedMatch}
          season={selectedMatchSeason ?? activeSeason}
          tables={tables}
          matchTables={matchTables}
          onClose={() => {
            setSelectedMatch(null)
            setSelectedMatchSeason(null)
          }}
        />
      )}
    </div>
  )
}
