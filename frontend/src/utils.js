import { resolvePlayerName } from './data/players.js'

export function isPlayed(match) {
  return Number.isFinite(match.gf) && Number.isFinite(match.ga)
}

export function resultOf(match) {
  if (!isPlayed(match)) return 'pending'
  if (match.gf > match.ga) return 'win'
  if (match.gf < match.ga) return 'loss'
  return 'draw'
}

export function resultLabel(result) {
  return {
    win: 'Sieg',
    draw: 'Unentschieden',
    loss: 'Niederlage',
    pending: 'Termin',
  }[result]
}

export function formatDate(iso) {
  const date = new Date(`${iso}T12:00:00`)
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function formatShortDate(iso) {
  const date = new Date(`${iso}T12:00:00`)
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function computeStats(matches) {
  const stats = { played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 }
  for (const match of matches) {
    if (!isPlayed(match)) continue
    stats.played += 1
    stats.goalsFor += match.gf
    stats.goalsAgainst += match.ga
    const result = resultOf(match)
    if (result === 'win') stats.wins += 1
    else if (result === 'draw') stats.draws += 1
    else stats.losses += 1
  }
  stats.diff = stats.goalsFor - stats.goalsAgainst
  return stats
}

export function computeForm(matches) {
  return [...matches]
    .filter(isPlayed)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-5)
    .map(resultOf)
}

function matchTimeValue(match) {
  return `${match.date}T${match.time || '00:00'}`
}

export function computeStandings(matches, { competition, uptoMatchId } = {}) {
  const league = matches.filter(
    (m) => m.competitionType === 'liga' && (!competition || m.competition === competition) && isPlayed(m),
  )
  league.sort((a, b) => matchTimeValue(a).localeCompare(matchTimeValue(b)) || (a.id || '').localeCompare(b.id || ''))
  let cutoff = league.length
  if (uptoMatchId) {
    const idx = league.findIndex((m) => m.id === uptoMatchId)
    cutoff = idx >= 0 ? idx + 1 : 0
  }
  const table = new Map()
  const ensure = (name) => {
    if (!table.has(name)) {
      table.set(name, { team: name, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, diff: 0, points: 0 })
    }
    return table.get(name)
  }
  for (const m of league.slice(0, cutoff)) {
    const home = m.home ? 'TSV St. Jürgen' : m.opponent
    const away = m.home ? m.opponent : 'TSV St. Jürgen'
    const hg = m.home ? m.gf : m.ga
    const ag = m.home ? m.ga : m.gf
    const h = ensure(home)
    const a = ensure(away)
    h.played += 1; a.played += 1
    h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg
    h.diff = h.gf - h.ga; a.diff = a.gf - a.ga
    if (hg > ag) { h.wins += 1; a.losses += 1; h.points += 3 }
    else if (hg < ag) { a.wins += 1; h.losses += 1; a.points += 3 }
    else { h.draws += 1; a.draws += 1; h.points += 1; a.points += 1 }
  }
  return [...table.values()].sort((a, b) =>
    b.points - a.points || b.diff - a.diff || b.gf - a.gf || a.team.localeCompare(b.team, 'de'),
  ).map((row, i) => ({ ...row, rank: i + 1 }))
}

// Same opponent, different word order in the source data.
const OPPONENT_ALIASES = {
  'JSG Axstedt/Born./Wall.': 'JSG Axstedt/Wall./Born.',
  'JSG Meyenburg/Aschendorf': 'JSG Meyenburg/Aschwarden',
  'JSG Meyenburg/Aschendorf II': 'JSG Meyenburg/Aschwarden II',
  'JSG Meyenburg/Aschendorf III': 'JSG Meyenburg/Aschwarden III',
}

export function canonicalOpponent(name) {
  const trimmed = String(name || '').trim()
  return OPPONENT_ALIASES[trimmed] || trimmed
}

// Overall record against each opponent across all seasons/competitions played.
export function computeOpponentStats(seasons) {
  const byOpponent = new Map()

  for (const season of seasons) {
    for (const match of season.matches) {
      if (!isPlayed(match)) continue
      const opponent = canonicalOpponent(match.opponent)
      if (!byOpponent.has(opponent)) {
        byOpponent.set(opponent, {
          opponent,
          matches: [],
          seasons: new Set(),
          homeMatches: [],
          awayMatches: [],
        })
      }
      const entry = byOpponent.get(opponent)
      entry.matches.push(match)
      entry.seasons.add(season.label)
      if (match.home) entry.homeMatches.push(match)
      else entry.awayMatches.push(match)
    }
  }

  const rows = [...byOpponent.values()].map((entry) => {
    const stats = computeStats(entry.matches)
    const home = computeStats(entry.homeMatches)
    const away = computeStats(entry.awayMatches)
    const sorted = [...entry.matches].sort(
      (a, b) => matchTimeValue(a).localeCompare(matchTimeValue(b)) || (a.id || '').localeCompare(b.id || ''),
    )
    const biggestWin = sorted.reduce((best, m) => {
      const diff = m.gf - m.ga
      if (diff <= 0) return best
      if (!best || diff > best.gf - best.ga || (diff === best.gf - best.ga && m.gf > best.gf)) return m
      return best
    }, null)

    return {
      opponent: entry.opponent,
      played: stats.played,
      wins: stats.wins,
      draws: stats.draws,
      losses: stats.losses,
      gf: stats.goalsFor,
      ga: stats.goalsAgainst,
      diff: stats.diff,
      points: stats.wins * 3 + stats.draws,
      winRate: stats.played ? (stats.wins / stats.played) * 100 : 0,
      home,
      away,
      seasons: [...entry.seasons],
      lastMatch: sorted[sorted.length - 1] || null,
      firstMatch: sorted[0] || null,
      biggestWin,
    }
  })

  return rows.sort(
    (a, b) =>
      b.played - a.played ||
      b.points - a.points ||
      b.diff - a.diff ||
      b.gf - a.gf ||
      a.opponent.localeCompare(b.opponent, 'de'),
  )
}

// Goals/assists breakdown for a set of matches (e.g. all games vs one opponent,
// or a whole season). Events are only recorded for some matches, so unattributed
// goals (k.A. / club name instead of a scorer) are reported separately.
export function computeScorerStats(matches) {
  const played = matches.filter(isPlayed)
  const withEvents = played.filter((m) => (m.events || []).length > 0)
  const tsv = new Map()
  const opp = new Map()
  let ownGoalsFor = 0
  let ownGoalsAgainst = 0
  let unattributedFor = 0
  let unattributedAgainst = 0

  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-zäöüß0-9]+/g, '')
  const ensure = (map, name) => {
    if (!map.has(name)) map.set(name, { name, goals: 0, assists: 0, matchIds: new Set() })
    return map.get(name)
  }

  for (const match of played) {
    for (const event of match.events || []) {
      const isTsv = event.team === 'tsv'
      if (event.type === 'og') {
        if (isTsv) ownGoalsFor += 1
        else ownGoalsAgainst += 1
        continue
      }
      const raw = String(event.player || '').trim()
      const unattributed =
        !raw || raw.startsWith('k.A.') || (!isTsv && norm(raw) === norm(match.opponent))
      if (unattributed) {
        if (isTsv) unattributedFor += 1
        else unattributedAgainst += 1
        continue
      }
      const name = isTsv ? resolvePlayerName(raw) : raw
      const entry = ensure(isTsv ? tsv : opp, name)
      entry.goals += 1
      entry.matchIds.add(match.id)
      if (isTsv && event.note) {
        const assist = String(event.note).match(/^(?:Vorlage|Chippass)\s+(.+)$/)
        if (assist) ensure(tsv, resolvePlayerName(assist[1].trim())).assists += 1
      }
    }
  }

  const finish = (map) =>
    [...map.values()]
      .map(({ matchIds, ...rest }) => ({ ...rest, matches: matchIds.size }))
      .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name, 'de'))

  return {
    tsv: finish(tsv),
    opp: finish(opp),
    ownGoalsFor,
    ownGoalsAgainst,
    unattributedFor,
    unattributedAgainst,
    played: played.length,
    withEvents: withEvents.length,
    goalsFor: played.reduce((sum, m) => sum + m.gf, 0),
    goalsAgainst: played.reduce((sum, m) => sum + m.ga, 0),
  }
}

export function computeSeasonStats(season) {
  const played = season.matches.filter(isPlayed).sort((a, b) => matchTimeValue(a).localeCompare(matchTimeValue(b)))
  const league = played.filter((m) => m.competitionType === 'liga')
  const scorers = new Map()
  let ownGoalsFor = 0
  let tsvGoalsFromEvents = 0
  for (const m of played) {
    for (const e of m.events || []) {
      if (e.team !== 'tsv') continue
      tsvGoalsFromEvents += 1
      if (e.type === 'og') { ownGoalsFor += 1; continue }
      const raw = e.player || ''
      if (!raw || raw.startsWith('k.A.')) continue
      const name = resolvePlayerName(raw)
      scorers.set(name, (scorers.get(name) || 0) + 1)
    }
  }
  const topScorers = [...scorers.entries()]
    .map(([name, goals]) => ({ name, goals }))
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, 'de'))
    .slice(0, 5)

  const stats = computeStats(played)
  const avgFor = stats.played ? (stats.goalsFor / stats.played) : 0
  const avgAgainst = stats.played ? (stats.goalsAgainst / stats.played) : 0
  const cleanSheets = played.filter((m) => m.ga === 0).length
  const failedToScore = played.filter((m) => m.gf === 0).length

  let biggestWin = null
  let biggestLoss = null
  for (const m of played) {
    const diff = m.gf - m.ga
    if (diff > 0 && (!biggestWin || diff > (biggestWin.gf - biggestWin.ga) || (diff === (biggestWin.gf - biggestWin.ga) && m.gf > biggestWin.gf))) biggestWin = m
    if (diff < 0 && (!biggestLoss || diff < (biggestLoss.gf - biggestLoss.ga) || (diff === (biggestLoss.gf - biggestLoss.ga) && m.ga > biggestLoss.ga))) biggestLoss = m
  }

  // streaks
  let curW = 0, curU = 0, curL = 0, maxW = 0, maxU = 0, maxL = 0
  for (const m of played) {
    const r = resultOf(m)
    if (r === 'win') { curW++; curU=0; curL=0; maxW=Math.max(maxW,curW) }
    else if (r === 'draw') { curU++; curW=0; curL=0; maxU=Math.max(maxU,curU) }
    else { curL++; curW=0; curU=0; maxL=Math.max(maxL,curL) }
  }
  // current unbeaten
  let unbeaten = 0
  for (let i = played.length - 1; i >= 0; i--) { if (resultOf(played[i]) !== 'loss') unbeaten++; else break }

  const home = computeStats(played.filter((m) => m.home))
  const away = computeStats(played.filter((m) => !m.home))

  return {
    playedCount: stats.played,
    avgFor, avgAgainst, cleanSheets, failedToScore,
    biggestWin, biggestLoss,
    topScorers, ownGoalsFor, tsvGoalsFromEvents,
    maxWinStreak: maxW, maxUnbeaten: Math.max(maxW, maxU, unbeaten), currentUnbeaten: unbeaten,
    home, away, league,
  }
}
