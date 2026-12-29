import { airCushionScene } from './air-cushion-scene'
import { archerScene } from './archer-scene'
import { astronautScene } from './astronaut-scene'
import { ballScene } from './ball-scene'
import { catScene } from './cat-scene'
import { clapScene } from './clap-scene'
import { fallingLettersScene } from './falling-letters-scene'
import { fishingScene } from './fishing-scene'
import { letterScene } from './letter-scene'
import { magnetScene } from './magnet-scene'
import { ninjaScene } from './ninja-scene'
import { octopusScene } from './octopus-scene'
import { paperBirdScene } from './paper-bird-scene'
import { penguinScene } from './penguin-scene'
import { pixelsScene } from './pixels-scene'
import type { PlayableScene } from './playable-scene'
import { recordScene } from './record-scene'
import { samuraiScene } from './samurai-scene'
import { screwScene } from './screw-scene'
import { signScene } from './sign-scene'
import { skaterScene } from './skater-scene'
import { skeletonScene } from './skeleton-scene'
import { stationBoardScene } from './station-board-scene'
import { swallowScene } from './swallow-scene'
import { tableclothScene } from './tablecloth-scene'
import { zipScene } from './zip-scene'

// All scenes, for a page that shows them. An app imports only the one it plays,
// so the others are never copied into it.
export const THEME_SCENES: readonly PlayableScene[] = [
  skeletonScene,
  archerScene,
  samuraiScene,
  ninjaScene,
  recordScene,
  tableclothScene,
  screwScene,
  swallowScene,
  airCushionScene,
  ballScene,
  zipScene,
  skaterScene,
  catScene,
  penguinScene,
  octopusScene,
  signScene,
  letterScene,
  clapScene,
  fishingScene,
  astronautScene,
  pixelsScene,
  magnetScene,
  stationBoardScene,
  paperBirdScene,
  fallingLettersScene,
]
