import { useEffect, useState } from 'react'
import type { SceneChoice } from 'touchmade/theme-toggle'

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

function waitUntilIdle(run: () => void) {
  // Safari doesn't tell when it is idle.
  if (typeof requestIdleCallback == 'undefined') {
    const timer = setTimeout(run, SOON_MILLISECONDS)

    return function stopTimer() {
      clearTimeout(timer)
    }
  }

  const idle = requestIdleCallback(run, { timeout: LONGEST_WAIT_MILLISECONDS })

  return function stopIdle() {
    cancelIdleCallback(idle)
  }
}

// Shared by all pages, so it is loaded once per visit.
let loadedScene: SceneChoice | undefined

const SOON_MILLISECONDS = 200
const LONGEST_WAIT_MILLISECONDS = 1500
