import { useEffect, useState } from 'react'
import type { THEME_SCENES } from 'touchmade/theme-scenes'

import type copy from '@/copy/theme-toggle.json'

type AllScenes = typeof THEME_SCENES

export type PlayableScene = AllScenes[number]

export type SceneName = keyof typeof copy.sceneNames

// In the order of the wall. The names are there before the scenes are.
export const SCENE_NAMES: readonly SceneName[] = [
  'skeleton',
  'archer',
  'samurai',
  'ninja',
  'record',
  'tablecloth',
  'screw',
  'swallow',
  'air-cushion',
  'ball',
  'zip',
  'skater',
  'cat',
  'penguin',
  'octopus',
  'sign',
  'letter',
  'clap',
  'fishing',
  'astronaut',
  'pixels',
  'magnet',
  'station-board',
  'paper-bird',
  'falling-letters',
]

// The scenes are heavy, and only the page of the theme button shows them. So
// they come after that page, and no other page ever loads them.
export function useAllScenes() {
  const [scenes, setScenes] = useState<AllScenes>(loadedScenes)

  useEffect(function loadAfterFirstDrawing() {
    let isGone = false

    async function loadScenes() {
      try {
        const sceneFile = await import('touchmade/theme-scenes')

        loadedScenes = sceneFile.THEME_SCENES
      } catch (error) {
        // The names stay, and the plain effects work without the scenes.
        console.error({ error })
      }

      if (isGone == false) {
        setScenes(loadedScenes)
      }
    }

    loadScenes()

    return function leavePage() {
      isGone = true
    }
  }, [])

  return function findScene(name: SceneName) {
    return scenes.find(function hasThisName(scene) {
      return scene.name == name
    })
  }
}

// Shared by all pages, so they are loaded once per visit.
let loadedScenes: AllScenes = []
