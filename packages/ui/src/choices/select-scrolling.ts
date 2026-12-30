// The list of a Select: how it scrolls, and where it opens so that the chosen row
// covers the trigger.
import {
  createContext,
  useContext,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSelect } from './select-state'

type ScrollEdge = 'up' | 'down'

interface SelectScrolling {
  claimEdge: (edge: ScrollEdge) => () => void
}

const LIST_SCROLL_STEP = 40

export const SharedScrolling = createContext<SelectScrolling | null>(null)

export function useSelectScrolling() {
  const isMotionReduced = useReducedMotion()
  const { listNode, scrollToChosenRow, triggerRef } = useSelect()
  const listTop = useRef(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [claimedEdges, setClaimedEdges] = useState<readonly ScrollEdge[]>([])
  const listOverflows = contentHeight > viewportHeight

  function scrollListBy(distance: number) {
    listTop.current = Math.max(listTop.current + distance, 0)
    listNode.current?.scrollTo({
      y: listTop.current,
      animated: isMotionReduced == false,
    })
  }

  function claimEdge(edge: ScrollEdge) {
    setClaimedEdges(function addEdge(edges) {
      return [...edges, edge]
    })

    return function releaseEdge() {
      setClaimedEdges(function dropEdge(edges) {
        return edges.filter(function isOther(claimedEdge) {
          return claimedEdge != edge
        })
      })
    }
  }

  return {
    claimEdge,
    showsUpButton: listOverflows && claimedEdges.includes('up'),
    showsDownButton: listOverflows && claimedEdges.includes('down'),
    scrollUp() {
      scrollListBy(-LIST_SCROLL_STEP)
    },
    scrollDown() {
      scrollListBy(LIST_SCROLL_STEP)
    },
    rememberContent(_width: number, height: number) {
      setContentHeight(height)
      scrollToChosenRow()
    },
    rememberViewport({ nativeEvent }: LayoutChangeEvent) {
      setViewportHeight(nativeEvent.layout.height)
      scrollToChosenRow()
    },
    rememberTop({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
      listTop.current = nativeEvent.contentOffset.y
    },
    // The chosen row lies over the trigger, middle on middle.
    readCoveredTop(panelTop: number) {
      const list = listNode.current?.getBoundingClientRect()
      const trigger = triggerRef.current?.getBoundingClientRect()
      const chosenRow = scrollToChosenRow()

      if (list == null || trigger == null || chosenRow == null) {
        return null
      }

      const { topInList, height } = chosenRow

      return list.top - panelTop + topInList - (trigger.height - height) / 2
    },
  }
}

// A scroll button only shows where the app puts it into the list.
export function useClaimedEdge(edge: ScrollEdge) {
  const scrolling = useContext(SharedScrolling)
  const claim = useEffectEvent(function claim() {
    return scrolling?.claimEdge(edge)
  })

  useLayoutEffect(function claimEdge() {
    return claim()
  }, [])
}
