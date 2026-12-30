import { useEffect } from 'react'
import { SwipeAction, type SwipeButton } from 'touchmade/swipe-action'
import copy from '@/copy/swipe-action.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

const LEADING_BUTTONS: readonly SwipeButton[] = [
  { name: 'pin', label: copy.pin, variant: 'default' },
]

const TRAILING_BUTTONS: readonly SwipeButton[] = [
  { name: 'more', label: copy.more, variant: 'default' },
  { name: 'delete', label: copy.delete, variant: 'destructive' },
]

function handlePressMenuButton() {
  return
}

export function SwipeActionExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <ExampleCase api={copy.shutApi} name={copy.shutName} span="full">
          <SwipeAction
            defaultRest="shut"
            description={copy.shutDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.shutTitle}
            trailingButtons={TRAILING_BUTTONS}
            onButtonPress={handlePressMenuButton}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.trailingApi}
          name={copy.trailingName}
          span="full"
        >
          <SwipeAction
            defaultRest="trailing"
            description={copy.trailingDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.trailingTitle}
            trailingButtons={TRAILING_BUTTONS}
            onButtonPress={handlePressMenuButton}
          />
        </ExampleCase>

        <ExampleCase api={copy.leadingApi} name={copy.leadingName} span="full">
          <SwipeAction
            defaultRest="leading"
            description={copy.leadingDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.leadingTitle}
            trailingButtons={TRAILING_BUTTONS}
            onButtonPress={handlePressMenuButton}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
