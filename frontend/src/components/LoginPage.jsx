import { useState } from 'react'
import { Lock, LogIn, User } from 'lucide-react'
import { club } from '../data/team.js'

// Client-seitiger Zugangsschutz – kein echter Sicherheitsmechanismus,
// da der Code auf GitHub Pages öffentlich ausgeliefert wird.
const AUTH = { u: 'c3RqdWVyZ2Vu', p: 'dWx0cmE=' } // base64: stjuergen / ultra

function decode(value) {
  try {
    return atob(value)
  } catch {
    return ''
  }
}

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (username.trim() === decode(AUTH.u) && password === decode(AUTH.p)) {
      onLogin()
    } else {
      setError('Benutzername oder Passwort ist falsch.')
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <img className="login-logo" src={club.logo} alt={`${club.name} Logo`} />
        <span className="section-kicker">{club.name}</span>
        <h1>Anmeldung</h1>
        <p className="login-hint">Bitte melde dich an, um die Spiele und Statistiken zu sehen.</p>

        <label className="login-field">
          <span><User size={15} /> Benutzername</span>
          <input
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value)
              setError('')
            }}
            autoFocus
          />
        </label>

        <label className="login-field">
          <span><Lock size={15} /> Passwort</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setError('')
            }}
          />
        </label>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button type="submit" className="login-submit">
          <LogIn size={16} /> Anmelden
        </button>
      </form>
    </div>
  )
}
