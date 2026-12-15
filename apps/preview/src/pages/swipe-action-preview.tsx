import { SwipeAction, type SwipeButton } from 'base-native/swipe-action'
import { useEffect } from 'react'
import copy from '@/copy/swipe-action.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const LEADING_BUTTONS: readonly SwipeButton[] = [
  { name: 'pin', label: copy.pin, tone: 'plain' },
]

const TRAILING_BUTTONS: readonly SwipeButton[] = [
  { name: 'more', label: copy.more, tone: 'plain' },
  { name: 'delete', label: copy.delete, tone: 'danger' },
]

function handlePressMenuButton() {
  return
}

export function SwipeActionPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <SampleCase api={copy.shutApi} name={copy.shutName} span="full">
          <SwipeAction
            defaultRest="shut"
            detail={copy.shutDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.shutTitle}
            trailingButtons={TRAILING_BUTTONS}
            onPressButton={handlePressMenuButton}
          />
        </SampleCase>

        <SampleCase
          api={copy.trailingApi}
          name={copy.trailingName}
          span="full"
        >
          <SwipeAction
            defaultRest="trailing"
            detail={copy.trailingDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.trailingTitle}
            trailingButtons={TRAILING_BUTTONS}
            onPressButton={handlePressMenuButton}
          />
        </SampleCase>

        <SampleCase api={copy.leadingApi} name={copy.leadingName} span="full">
          <SwipeAction
            defaultRest="leading"
            detail={copy.leadingDetail}
            entrance="none"
            leadingButtons={LEADING_BUTTONS}
            title={copy.leadingTitle}
            trailingButtons={TRAILING_BUTTONS}
            onPressButton={handlePressMenuButton}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
