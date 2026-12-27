import { useEffect, useRef } from 'react'
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native'

export type ListFooterStatus = 'idle' | 'loading' | 'error' | 'end'

interface NextPage {
  status: ListFooterStatus
  onLoadMore: () => void
  // How far from the end the next page is asked for.
  distance?: number
}

export interface ListPlace {
  scrolledDown: number
  visibleHeight: number
  contentHeight: number
}

interface EndOfList extends ListPlace {
  distance: number
}

interface AskMoment extends EndOfList {
  status: ListFooterStatus
  hasAsked: boolean
  isScrolling: boolean
  // The list's height when the last page was asked for.
  heightWhenAsked: number | null
}

const DISTANCE_BEFORE_THE_END = 300

// Give what it returns to any ScrollView or list. It asks for the next page
// shortly before the end, and at once when the first page doesn't fill the
// screen.
export function useNextPage({
  status,
  onLoadMore,
  distance = DISTANCE_BEFORE_THE_END,
}: NextPage) {
  const place = useRef<ListPlace>({
    scrolledDown: 0,
    visibleHeight: 0,
    contentHeight: 0,
  })
  const hasAsked = useRef(false)
  const heightWhenAsked = useRef<number | null>(null)

  function askNearTheEnd(isScrolling: boolean) {
    const isTime = shouldAskForNextPage({
      ...place.current,
      distance,
      hasAsked: hasAsked.current,
      heightWhenAsked: heightWhenAsked.current,
      isScrolling,
      status,
    })

    if (isTime == false) {
      return
    }

    hasAsked.current = true
    heightWhenAsked.current = place.current.contentHeight
    onLoadMore()
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new status can make the next page possible
  useEffect(
    function askAgainAfterAnAnswer() {
      if (status != 'idle') {
        hasAsked.current = false
        return
      }

      askNearTheEnd(false)
    },
    [status],
  )

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    place.current.scrolledDown = nativeEvent.contentOffset.y
    askNearTheEnd(true)
  }

  function onLayout(event: LayoutChangeEvent) {
    place.current.visibleHeight = event.nativeEvent.layout.height
    askNearTheEnd(false)
  }

  function onContentSizeChange(_width: number, contentHeight: number) {
    place.current.contentHeight = contentHeight

    if (contentHeight != heightWhenAsked.current) {
      hasAsked.current = false
    }

    askNearTheEnd(false)
  }

  return { onContentSizeChange, onLayout, onScroll, scrollEventThrottle: 16 }
}

export function shouldAskForNextPage(moment: AskMoment): boolean {
  if (moment.status != 'idle' || moment.hasAsked) {
    return false
  }

  // An answer without new rows must not ask again and again by itself.
  const hasNothingNew = moment.contentHeight == moment.heightWhenAsked

  if (hasNothingNew && moment.isScrolling == false) {
    return false
  }

  return isNearTheEnd(moment)
}

export function isNearTheEnd({
  scrolledDown,
  visibleHeight,
  contentHeight,
  distance,
}: EndOfList): boolean {
  if (visibleHeight == 0 || contentHeight == 0) {
    return false
  }

  const leftBelow = contentHeight - visibleHeight - scrolledDown

  return leftBelow <= distance
}
