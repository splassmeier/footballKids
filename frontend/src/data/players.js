// Spielnummer -> Spielername (geprüft)
export const numberToName = {
  1: 'Jonah Nordmann',
  2: 'Jascha Horstmann',
  3: 'Tom Brunschede',
  4: 'Emil Bick',
  5: 'Tristan Gnewuch',
  6: 'Jonas Plaßmeier',
  7: 'Loah Hapke',
  8: 'Jannis Pascal Köller',
  9: 'Noah Eilers',
  10: 'Ben-Luca Kuhn',
  11: 'Jonte Hufe',
  12: 'Tamino Lemke',
  13: 'Jonte Repke',
  14: 'Leonard Sohn',
  15: 'Klaas Lenz',
  16: 'Mika Pero',
  17: 'Taha Zeitoun',
  18: 'Julius Böhmer',
  19: 'Klaas Lenz',
  20: 'Julian Kortz',
  21: 'Cenk Obarowski',
  22: 'Jonah Nordmann',
  29: 'Tim Haltermann',
};

// Name -> Nummer(n) (abgeleitet; mehrere Nummern = Nummernwechsel)
export const nameToNumbers = Object.entries(numberToName).reduce((acc, [num, name]) => {
  const n = Number(num);
  if (!name || name === 'k.A.') return acc;
  (acc[name] ??= []).push(n);
  return acc;
}, /** @type {Record<string, number[]>} */ ({}));

const aliasToFull = {
  Horstmann: 'Jascha Horstmann',
  Hufe: 'Jonte Hufe',
  Kuhn: 'Ben-Luca Kuhn',
  Bick: 'Emil Bick',
  Sohn: 'Leonard Sohn',
  Nordmann: 'Jonah Nordmann',
  'Köller': 'Jannis Pascal Köller',
  'Plaßmeier': 'Jonas Plaßmeier',
  Kortz: 'Julian Kortz',
  Kort: 'Julian Kortz',
  Eilers: 'Noah Eilers',
  Lemke: 'Tamino Lemke',
  Gnewuch: 'Tristan Gnewuch',
  Brunschede: 'Tom Brunschede',
  Pero: 'Mika Pero',
  Zeitoun: 'Taha Zeitoun',
  Haltermann: 'Tim Haltermann',
  Obarowski: 'Cenk Obarowski',
  Lenz: 'Klaas Lenz',
  Hapke: 'Loah Hapke',
  Repke: 'Jonte Repke',
  'Böhmer': 'Julius Böhmer',
};

export function resolvePlayerName(name) {
  if (!name || typeof name !== 'string') return name;
  const s = name.trim();
  if (!s || s === 'k.A.' || /^k\.A\./.test(s)) return s;
  if (nameToNumbers[s]) return s;
  return aliasToFull[s] || s;
}

export function numberForName(name) {
  const full = resolvePlayerName(name);
  const nums = nameToNumbers[full];
  if (!nums || nums.length === 0) return null;
  return nums[0];
}

// Spielerfotos von fussball.de (Dateien liegen in public/players/).
// Nur Spieler mit hinterlegtem fussball.de-Profilfoto stehen hier;
// alle anderen bekommen in der UI einen Initialen-Platzhalter.
export const playerPhotos = {
  'Jonah Nordmann': 'jonah-nordmann.jpg',
  'Jascha Horstmann': 'jascha-horstmann.jpg',
  'Tom Brunschede': 'tom-brunschede.jpg',
  'Tristan Gnewuch': 'tristan-gnewuch.jpg',
  'Loah Hapke': 'loah-hapke.jpg',
  'Jannis Pascal Köller': 'jannis-pascal-koeller.jpg',
  'Noah Eilers': 'noah-eilers.jpg',
  'Ben-Luca Kuhn': 'ben-luca-kuhn.jpg',
  'Leonard Sohn': 'leonard-sohn.jpg',
  'Klaas Lenz': 'klaas-lenz.jpg',
  'Julian Kortz': 'julian-kortz.jpg',
}

export function photoForName(name) {
  const full = resolvePlayerName(name)
  const file = playerPhotos[full]
  return file ? `players/${file}` : null
}

// Eindeutige Spielerliste (nach erster Spielernummer sortiert) für die Kader-Übersicht
export function squadPlayers() {
  return Object.entries(nameToNumbers)
    .map(([name, numbers]) => ({ name, number: Math.min(...numbers), photo: photoForName(name) }))
    .sort((a, b) => a.number - b.number || a.name.localeCompare(b.name, 'de'))
}

export function formatPlayer(player, { isGk = false } = {}) {
  if (typeof player === 'string') {
    const name = resolvePlayerName(player);
    const num = isGk ? null : numberForName(name);
    return { name, number: num, isGk };
  }
  const name = resolvePlayerName(player?.name);
  const num = player?.number != null ? Number(player.number) : numberForName(name);
  return { name, number: num, isGk };
}
