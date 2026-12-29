import { useEffect, useState } from 'react'
import type { SceneChoice } from 'touchmade/theme-toggle'

import { waitUntilIdle } from '@/docs/window/wait-until-idle'

// The skeleton of the button at the top of every page. It comes after the page
// itself, so a press finds it ready and the first drawing never waits for it.
export function useSceneWhenIdle(): SceneChoice | undefined {
  const [scene, setScene] = useState<SceneChoice | undefined>(loadedScene)

  useEffect(function loadAfterFirstDrawing() {
    if (loadedScene != null) {
      return
    }

    let isGone = false

    async function loadScene() {
      try {
        const { skeletonScene } = await import('touchmade/skeleton-scene')

        loadedScene = skeletonScene
      } catch (error) {
        // Without the scene the button still changes the theme.
        console.error({ error })
      }

      if (isGone == false) {
        setScene(loadedScene)
      }
    }

    const stopWaiting = waitUntilIdle(loadScene)

    return function leavePage() {
      isGone = true
      stopWaiting()
    }
  }, [])

  return scene
}

// Shared by all pages, so it is loaded once per visit.
let loadedScene: SceneChoice | undefined
