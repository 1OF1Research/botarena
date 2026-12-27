/**
 * BotArena is a static sealed-bid duel simulator for autonomous bot strategies.
 * This script packages it with its four captures and uses the make.fun kit's
 * library to generate the dossier from the packaged files.
 */
import { copyFileSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const MiB = 1024 * 1024
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const gameEntries = 993
const gameBytes = 48 * MiB
const dossierBytes = 1.5 * MiB

function check(label: string, actual: number, limit: number) {
  if (actual > limit) throw new Error(`${label} exceeds limit (${actual} > ${limit})`)
}

function packageGame() {
  mkdirSync(output, { recursive: true })
  // Count existing entries too, replacing their sizes when refreshing a build.
  const sizes = new Map<string, number>()
  let total = 0
  function account(path: string, bytes: number) {
    total += bytes - (sizes.get(path) ?? 0)
    sizes.set(path, bytes)
    check('Output entries', sizes.size, 1000)
    check('Output bytes', total, 64 * MiB)
  }

  function inventory(dir: string) {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      const info = lstatSync(path)
      if (info.isDirectory()) {
        account(path, 0)
        inventory(path)
      } else if (info.isFile() && info.nlink === 1) {
        account(path, info.size)
      } else {
        throw new Error(`Unsupported output entry: ${path}`)
      }
    }
  }
  inventory(output)

  let count = 0
  let bytes = 0
  function copy(relative: string, inGame: boolean) {
    const source = join(import.meta.dirname, relative)
    const target = join(output, relative)
    const info = lstatSync(source)
    const size = info.isFile() ? info.size : 0
    if (inGame && relative !== 'game') {
      check('game/ entries', ++count, gameEntries)
      bytes += size
      check('game/ bytes', bytes, gameBytes)
      if (relative === join('game', 'index.html')) check('game/index.html bytes', size, MiB)
    }
    account(target, size)
    if (info.isDirectory()) {
      mkdirSync(target, { recursive: true })
      for (const name of readdirSync(source).sort()) copy(join(relative, name), inGame)
    } else if (info.isFile()) {
      copyFileSync(source, target)
    } else {
      throw new Error(`Unsupported source entry: ${relative}`)
    }
  }

  copy('game', true)
  copy('screenshots', false)
  const dossier = buildDossier(output, {
    game_max_files: gameEntries,
    game_max_bytes: gameBytes,
    text_max_bytes: dossierBytes,
  })
  check('dossier.json bytes', dossier.byteLength, dossierBytes)
  const destination = join(output, 'dossier.json')
  account(destination, dossier.byteLength)
  writeFileSync(destination, dossier)
}

try {
  packageGame()
} catch (error) {
  console.error('BotArena packaging failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
}
