import { useState } from 'react'
import { SelectionBar, type SelectionBarAction } from 'touchmade/selection-bar'

import copy from '@/copy/selection-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface HeldBarProps {
  startCount: number
  actions: SelectionBarAction[]
  formatCount?: (count: number) => string
}

const SHORT_ACTIONS: SelectionBarAction[] = [
  { id: 'share', label: copy.share, icon: 'share' },
  { id: 'move', label: copy.move, icon: 'folder' },
]

const FULL_ACTIONS: SelectionBarAction[] = [
  ...SHORT_ACTIONS,
  { id: 'favorite', label: copy.favorite, icon: 'star' },
  {
    id: 'delete',
    label: copy.delete,
    icon: 'delete',
    variant: 'destructive',
  },
]

export function SelectionBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <HeldBar actions={SHORT_ACTIONS} startCount={2} />
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <HeldBar actions={FULL_ACTIONS} startCount={12} />
        </ExampleCase>

        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <HeldBar
            actions={SHORT_ACTIONS}
            formatCount={countPhotos}
            startCount={148}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function countPhotos(count: number) {
  return `${count} ${copy.photosSelected}`
}

// An example has nothing to clear, so the cross counts one less and starts over.
function HeldBar({ startCount, actions, formatCount }: HeldBarProps) {
  const [count, setCount] = useState(startCount)

  function takeOneAway() {
    if (count > 1) {
      setCount(count - 1)
      return
    }

    setCount(startCount)
  }

  return (
    <SelectionBar
      actions={actions}
      count={count}
      words={{ selected: formatCount }}
      onClear={takeOneAway}
    />
  )
}
