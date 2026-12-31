// Run it after recording: node scripts/name-films.mjs
// It puts a short hash of the content into the name of every new film and still,
// so an unchanged file keeps its name and browsers keep their copy.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

const FILM_FOLDER = new URL('../public/media/pricing/', import.meta.url)
const NAMES_FILE = new URL('../src/pricing/film-names.json', import.meta.url)

const writtenNames = JSON.parse(readFileSync(NAMES_FILE, 'utf8'))
const files = readdirSync(FILM_FOLDER).sort()

for (const file of files) {
  const nameParts = file.split('.')
  const shortName = nameParts[0]
  const kind = nameParts.at(-1)
  const content = readFileSync(new URL(file, FILM_FOLDER))
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 8)
  const contentName = `${shortName}.${hash}.${kind}`

  renameSync(new URL(file, FILM_FOLDER), new URL(contentName, FILM_FOLDER))
  writtenNames[`${shortName}.${kind}`] = contentName
}

writeFileSync(NAMES_FILE, `${JSON.stringify(writtenNames, null, 2)}\n`)
