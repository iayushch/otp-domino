/**
 * The run's own small sounds. Plain audio elements, made once and reused.
 * The six figures play six rising notes that stop one short of home; a row that goes all the way over plays the
 * last one. Each tile that is struck gives a glass clack, a little higher than the one before.
 */
import note1 from './assets/sfx/note-1.mp3'
import note2 from './assets/sfx/note-2.mp3'
import note3 from './assets/sfx/note-3.mp3'
import note4 from './assets/sfx/note-4.mp3'
import note5 from './assets/sfx/note-5.mp3'
import note6 from './assets/sfx/note-6.mp3'
import noteHome from './assets/sfx/note-home.mp3'
import clack1 from './assets/sfx/clack-1.mp3'
import clack2 from './assets/sfx/clack-2.mp3'
import clack3 from './assets/sfx/clack-3.mp3'
import clack4 from './assets/sfx/clack-4.mp3'
import clack5 from './assets/sfx/clack-5.mp3'
import clack6 from './assets/sfx/clack-6.mp3'
import strike from './assets/sfx/strike.mp3'
import thud from './assets/sfx/thud.mp3'
import tick from './assets/sfx/set.mp3'
import land from './assets/sfx/land.mp3'
import clunk from './assets/sfx/clunk.mp3'
import bloom from './assets/sfx/bloom.mp3'
import whoosh from './assets/sfx/whoosh.mp3'
import no from './assets/sfx/no.mp3'
import drop1 from './assets/sfx/drop-1.mp3'
import drop2 from './assets/sfx/drop-2.mp3'
import drop3 from './assets/sfx/drop-3.mp3'
import drop4 from './assets/sfx/drop-4.mp3'
import drop5 from './assets/sfx/drop-5.mp3'
import drop6 from './assets/sfx/drop-6.mp3'

/** [file, level 0–1, how many may ring at once] */
const CLIPS = {
  'note-1': [note1, 0.6, 2], // a figure is entered
  'note-2': [note2, 0.6, 2],
  'note-3': [note3, 0.6, 2],
  'note-4': [note4, 0.6, 2],
  'note-5': [note5, 0.6, 2],
  'note-6': [note6, 0.6, 2],
  'note-home': [noteHome, 0.8, 1], // the row is a button: the note the six were leading to
  'clack-1': [clack1, 0.6, 2], // a tile is struck
  'clack-2': [clack2, 0.6, 2],
  'clack-3': [clack3, 0.6, 2],
  'clack-4': [clack4, 0.6, 2],
  'clack-5': [clack5, 0.6, 2],
  'clack-6': [clack6, 0.6, 2],
  strike: [strike, 0.7, 2], // the steel ball meets the first tile
  thud: [thud, 0.75, 1], // the last tile lands flat
  tick: [tick, 0.7, 6], // a tile sets down, the catch takes the ball, a reading
  land: [land, 0.5, 2], // the slab settles
  clunk: [clunk, 0.85, 1], // the first tile is stopped by the second
  bloom: [bloom, 0.6, 1], // the tiles become one
  whoosh: [whoosh, 0.4, 1], // the ball swings
  no: [no, 0.7, 1], // refused: two damped notes, falling
  'drop-1': [drop1, 0.42, 1], // a figure is taken back
  'drop-2': [drop2, 0.42, 1],
  'drop-3': [drop3, 0.42, 1],
  'drop-4': [drop4, 0.42, 1],
  'drop-5': [drop5, 0.42, 1],
  'drop-6': [drop6, 0.42, 1],
} as const satisfies Record<string, readonly [string, number, number]>

export type SoundName = keyof typeof CLIPS

type Pool = { els: HTMLAudioElement[]; next: number }
let pools: Record<string, Pool> | null = null

function ready() {
  if (pools || typeof Audio === 'undefined') return pools
  pools = {}
  for (const [name, [src, , voices]] of Object.entries(CLIPS)) {
    pools[name] = {
      next: 0,
      els: Array.from({ length: voices }, () => {
        const a = new Audio(src)
        a.preload = 'auto'
        return a
      }),
    }
  }
  return pools
}

/** Load the clips ahead of the first sound, so it starts on the beat. */
export function preload() {
  ready()
}

/** Play a sound now. Call it on the frame of its cause. */
export function play(name: SoundName, volume = 1) {
  const pool = ready()?.[name]
  if (!pool) return
  const a = pool.els[pool.next]
  pool.next = (pool.next + 1) % pool.els.length
  a.volume = Math.min(1, Math.max(0, CLIPS[name][1] * volume))
  a.currentTime = 0
  a.play().catch(() => {}) // browsers stay silent until the first tap or key: that is fine
}
