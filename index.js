/**
 * dsh-best-ddl — Host half.
 *
 * Stores the deadline event list in one JSON file under the DSH data directory
 * and answers the Client page over one exact Fetch route on the Connection
 * carrier. There is no model call, no session event, and no network request to
 * a third party.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

const PACKAGE = 'dsh-best-ddl'
const SLUG = 'dsh-best-ddl'
const ROUTE = `/api/${SLUG}/data`
const LOG = '[' + PACKAGE + '] '
const MAX_ITEMS = 2000
const MAX_TEXT = 500
const MAX_ID = 64

class DataError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

/** Absolute data file path, resolved per call so a test or launch can move the home. */
function dataFile() {
  const home = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME.trim() !== ''
    ? process.env.DSH_HOME.trim()
    : join(homedir(), '.dsh')
  return join(home, 'data', SLUG, 'deadlines.json')
}

/** JSON response that no cache may reuse. */
function jsonResponse(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store' },
  })
}

/** Structured failure the page maps to localized copy. */
function failure(code, message) {
  return { ok: false, error: { code, message } }
}

/** Whether a value is a real YYYY-MM-DD calendar date. */
function isDate(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day
}

/** One unguessable-enough identity for a new event row. */
function entryId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
}

/** Keep only well-formed rows, so a damaged file or request cannot poison the list. */
function normalize(raw) {
  if (!Array.isArray(raw)) return null
  const out = []
  const seen = new Set()
  for (let index = 0; index < raw.length && out.length < MAX_ITEMS; index += 1) {
    const value = raw[index]
    if (value === null || typeof value !== 'object') continue
    let text = typeof value.text === 'string' ? value.text.slice(0, MAX_TEXT) : ''
    let date = isDate(value.date) ? value.date : ''
    let kind = value.kind
    if (kind !== 'always' && kind !== 'casual' && kind !== 'date') {
      kind = date !== '' ? 'date' : ''
    }
    if (kind === 'date' && date === '') kind = ''
    let id = typeof value.id === 'string' && value.id.trim() !== ''
      ? value.id.trim().slice(0, MAX_ID)
      : entryId()
    while (seen.has(id)) id = entryId()
    seen.add(id)
    const createdAt = Number(value.createdAt)
    out.push({
      id,
      kind,
      date,
      text,
      createdAt: Number.isFinite(createdAt) && createdAt > 0 ? createdAt : Date.now(),
    })
  }
  return out
}

/** Read the saved list; a missing or unreadable file reads as empty. */
async function readData() {
  let text
  try {
    text = await readFile(dataFile(), 'utf8')
  } catch (error) {
    if (error && error.code === 'ENOENT') return { items: [], updatedAt: 0 }
    throw error
  }
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new DataError('CORRUPT_DATA', 'The deadline data file is not valid JSON')
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new DataError('CORRUPT_DATA', 'The deadline data file has an unexpected shape')
  }
  const items = normalize(parsed.items)
  if (items === null) {
    throw new DataError('CORRUPT_DATA', 'The deadline data file does not contain an items array')
  }
  const updatedAt = Number(parsed.updatedAt)
  return {
    items,
    updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : 0,
  }
}

/** Write the list atomically (temp file + rename) so a crash cannot truncate it. */
async function writeData(items) {
  const file = dataFile()
  await mkdir(dirname(file), { recursive: true })
  const updatedAt = Date.now()
  const temporary = file + '.tmp'
  await writeFile(temporary, JSON.stringify({ version: 1, updatedAt, items }, null, 2), 'utf8')
  await rename(temporary, file)
  return updatedAt
}

/** Preserve an existing file before replacing it, so a reset can be recovered. */
async function backupExisting(prefix) {
  const file = dataFile()
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = file.replace(/\.json$/, `.${prefix}-${stamp}.json`)
  try {
    await rename(file, backup)
  } catch (error) {
    if (error && error.code === 'ENOENT') return
    throw error
  }
}

/** Serialize read-modify-write cycles so two saves cannot overwrite each other. */
let dataChain = Promise.resolve()
function serialize(task) {
  const run = dataChain.then(task, task)
  dataChain = run.then(() => undefined, () => undefined)
  return run
}

/** Serve one page action. */
async function handle(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return jsonResponse(failure('BAD_REQUEST', 'The request body must be JSON'), 400)
  }
  if (body === null || typeof body !== 'object') {
    return jsonResponse(failure('BAD_REQUEST', 'The request body must be a JSON object'), 400)
  }
  try {
    switch (body.action) {
      case 'load': {
        const data = await serialize(() => readData())
        return jsonResponse({ ok: true, ...data })
      }
      case 'save': {
        const items = normalize(body.items)
        if (items === null) {
          return jsonResponse(failure('BAD_ITEMS', 'items must be an array'), 400)
        }
        const reset = body.reset === true
        const updatedAt = await serialize(async () => {
          if (reset) {
            await backupExisting('before-reset')
          } else {
            /* Refuse to replace a corrupt file unless the user explicitly resets. */
            await readData()
          }
          return writeData(items)
        })
        return jsonResponse({ ok: true, updatedAt, count: items.length })
      }
      default:
        return jsonResponse(failure('BAD_ACTION', 'Unknown action'), 400)
    }
  } catch (error) {
    if (error instanceof DataError) {
      return jsonResponse(failure(error.code, error.message), 409)
    }
    console.error(LOG + 'request failed:', error)
    return jsonResponse(failure('DATA_FAILED', String((error && error.message) || 'The deadline data could not be read or written')), 500)
  }
}

/** Host entry: mount the one Fetch route while a Connection carrier exists. */
export function apply(ctx) {
  ctx.inject(['connection'], (connectionCtx) => {
    const register = connectionCtx.connection?.fetch?.register
    if (typeof register !== 'function') {
      console.warn(LOG + 'connection.fetch.register is unavailable; the deadline route was not mounted')
      return
    }
    connectionCtx.effect(
      () => register({
        path: ROUTE,
        methods: ['POST'],
        requestBody: 'buffered',
        fetch: request => handle(request),
      }),
      PACKAGE + ': deadline data route',
    )
  })
}
