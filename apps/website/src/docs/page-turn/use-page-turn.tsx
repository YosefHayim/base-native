import { Component, useLayoutEffect } from 'react'
import { View } from 'react-native'

import {
  bringInNewPage,
  keepOldPage,
  PAGE_TURN_ID,
  showPageIsLost,
  waitForPage,
} from './page-turn'

interface PageTurnState {
  isPageLoading: boolean
  isPageLost: boolean
  pathname: string
  // The name of the page that was asked for, where it has one.
  title: string | undefined
}

// The last component comes apart, and its parts build the next one. All of it
// happens before the browser draws, so there is never an empty moment.
export function usePageTurn({
  isPageLoading,
  isPageLost,
  pathname,
  title,
}: PageTurnState) {
  useLayoutEffect(
    function turnThePage() {
      if (isPageLost) {
        showPageIsLost({ pathname, title })

        return
      }

      if (isPageLoading) {
        waitForPage({ pathname, title })

        return
      }

      bringInNewPage({ pathname, title })
    },
    [isPageLoading, isPageLost, pathname, title],
  )
}

interface PageTurnLayerProps {
  pathname: string
}

// The pictures and the parts are drawn into this place by page-turn.web.ts, over
// the page and under the list. It is a class because only a class hears of a
// change before React makes it, while the old page still stands.
export class PageTurnLayer extends Component<PageTurnLayerProps> {
  override getSnapshotBeforeUpdate(lastProps: PageTurnLayerProps) {
    if (lastProps.pathname != this.props.pathname) {
      keepOldPage()
    }

    return null
  }

  // React asks for it beside getSnapshotBeforeUpdate.
  override componentDidUpdate() {}

  override render() {
    return <View aria-hidden id={PAGE_TURN_ID} />
  }
}
