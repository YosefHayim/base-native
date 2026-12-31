import { StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { NativeModules, Platform } from '../../tests/react-native-stub'
import { ViewerShell } from './image-viewer-parts'

const stored = vi.hoisted(function createStore() {
  return { state: null as unknown }
})

// Keeps what a hook stores from one call to the next, and runs its effects.
vi.mock('react', async function keepOneState(readReact) {
  const react = await readReact<typeof import('react')>()

  function useKeptState(first: unknown) {
    return [
      stored.state ?? first,
      function keep(next: unknown) {
        stored.state = next
      },
    ]
  }

  function runAtOnce(effect: () => void) {
    effect()
  }

  return { ...react, useState: useKeptState, useEffect: runAtOnce }
})

afterEach(function goBackToTheBrowser() {
  Platform.OS = 'web'
  stored.state = null
  NativeModules['StatusBarManager'] = undefined
})

function readViewerRoom(statusBarHeight: number) {
  Platform.OS = 'ios'
  NativeModules['StatusBarManager'] = {
    getHeight(tell: (bar: { height: number }) => void) {
      tell({ height: statusBarHeight })
    },
  }

  const settings = {
    stage: 'screen',
    fade: 1,
    children: null,
  } as unknown as Parameters<typeof ViewerShell>[0]

  ViewerShell(settings)

  const window = ViewerShell(settings)

  return StyleSheet.flatten(window.props.children.props.style)
}

test('on an iPhone the viewer keeps its buttons off the clock and the home bar', function staysClear() {
  expect(readViewerRoom(54)).toMatchObject({
    paddingTop: 54,
    paddingBottom: 34,
  })
})

test('an iPhone without a camera cut has no home bar to stay clear of', function keepsOnlyClear() {
  expect(readViewerRoom(20)).toMatchObject({
    paddingTop: 20,
    paddingBottom: 0,
  })
})
