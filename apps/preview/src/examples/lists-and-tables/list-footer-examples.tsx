import { useEffect, useState } from 'react'
import { ListFooter, type ListFooterStatus } from 'touchmade/list-footer'

import copy from '@/copy/list-footer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const LOADING_MILLISECONDS = 1100

interface PressableFooterProps {
  restingStatus: ListFooterStatus
}

export function ListFooterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <ExampleCase api={copy.idleApi} name={copy.idleName} span="half">
          <PressableFooter restingStatus="idle" />
        </ExampleCase>

        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <PressableFooter restingStatus="loading" />
        </ExampleCase>

        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <PressableFooter restingStatus="error" />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <PressableFooter restingStatus="end" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// A press loads for a moment, then the example goes back to what it shows.
function PressableFooter({ restingStatus }: PressableFooterProps) {
  const [status, setStatus] = useState(restingStatus)

  useEffect(
    function restAfterAWhile() {
      if (status == restingStatus) {
        return
      }

      const restTimer = setTimeout(function rest() {
        setStatus(restingStatus)
      }, LOADING_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(restTimer)
      }
    },
    [restingStatus, status],
  )

  function loadMore() {
    setStatus('loading')
  }

  return (
    <ListFooter
      words={{
        endReached: copy.endWords,
        loadingFailed: copy.errorWords,
        loadingMore: copy.loadingWords,
        loadMore: copy.idleMore,
      }}
      entrance="none"
      status={status}
      onLoadMore={loadMore}
    />
  )
}
