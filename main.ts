// UMBRAPIN • package the static vault and its captured frames.
import {
  cpSync, existsSync, mkdirSync, writeFileSync, readdirSync,
  lstatSync, openSync, readSync, closeSync
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier, DossierError, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts'

const source = fileURLToPath(new URL('.', import.meta.url))
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
}

mkdirSync(destination, { recursive: true })
for (const folder of ['game', 'screenshots']) {
  const from = join(source, folder)
  const to = join(destination, folder)
  if (folder === 'screenshots') mkdirSync(to, { recursive: true })
  if (folder === 'game' || existsSync(from)) cpSync(from, to, { recursive: true })
}

try {
  const dossier = buildDossier(destination, caps)
  writeFileSync(join(destination, 'dossier.json'), dossier)
} catch (error) {
  if (!(error instanceof DossierError)) throw error
  const issues = audit()
  console.error('main.ts: no dossier.json written', ...issues.map(issue => '\n  ' + issue), '\n' + error.message)
  process.exitCode = 1
}

// Recheck all entries after the vendor's first refusal.
function audit() {
  const issues = []
  let count = 0, bytes = 0, index = false
  function limit(name, value, max) {
    if (value > max) issues.push('dossier cap: ' + name + ' ' + value + ' (max ' + max + ')')
  }
  function walk(folder) {
    for (const entry of readdirSync(join(destination, folder), { withFileTypes: true })) {
      const name = folder + '/' + entry.name
      count++
      limit(name + ' path bytes', Buffer.byteLength(name), caps.game_path_max_bytes)
      if (entry.isDirectory()) walk(name)
      else if (entry.isFile()) {
        const size = lstatSync(join(destination, name)).size
        bytes += size
        if (name === 'game/index.html') {
          index = true
          limit(name, size, INDEX_HTML_MAX_BYTES)
        }
      } else issues.push('dossier: special file ' + name)
    }
  }
  try { walk('game') } catch { issues.push('dossier: cannot read game tree') }
  if (!index) issues.push('dossier: missing game/index.html')
  limit('game entries', count, caps.game_max_files)
  limit('game bytes', bytes, caps.game_max_bytes)
  const dir = join(destination, 'screenshots')
  const frames = readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && !e.name.startsWith('.'))
  if (!frames.length) issues.push('dossier: screenshots/ holds no image')
  limit('screenshots', frames.length, caps.screenshots.max)
  for (const { name } of frames) {
    const file = join(dir, name)
    if (!/^[a-z0-9_][a-z0-9_.-]{0,127}$/i.test(name)) issues.push('dossier: invalid filename ' + name)
    limit(name, lstatSync(file).size, caps.screenshots.max_bytes)
    const header = Buffer.alloc(8)
    const fd = openSync(file, 'r')
    try { readSync(fd, header, 0, 8, 0) } finally { closeSync(fd) }
    const hex = header.toString('hex')
    if (hex !== '89504e470d0a1a0a' && !hex.startsWith('ffd8ff'))
      issues.push('dossier: expected PNG or JPEG in ' + name)
  }
  return issues
}
