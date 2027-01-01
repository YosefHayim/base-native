import { useEffect } from 'react'
import { StyleSheet, Text } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'touchmade/action-sheet'
import { design } from 'touchmade/design'

import copy from '@/copy/action-sheet.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

const NO_ENTRANCE = 'none' as const

export function ActionSheetExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.panelNote} title={copy.panelTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="full">
          <ActionSheet entrance={NO_ENTRANCE} open>
            <ActionSheetPanel docked>
              <ActionSheetGroup
                description={copy.photoNote}
                title={copy.photoTitle}
              >
                <ActionSheetChoice label={copy.share} />
                <ActionSheetChoice label={copy.remove} variant="destructive" />
                <ActionSheetChoice disabled label={copy.keep} />
              </ActionSheetGroup>
              <ActionSheetCancel label={copy.cancel} />
            </ActionSheetPanel>
          </ActionSheet>
        </ExampleCase>

        <ExampleCase api={copy.closedApi} name={copy.closedName} span="third">
          <ActionSheet entrance={NO_ENTRANCE}>
            <ActionSheetTrigger style={styles.trigger}>
              <Text style={styles.triggerLabel}>{copy.trigger}</Text>
            </ActionSheetTrigger>

            <ActionSheetPanel>
              <ActionSheetGroup
                description={copy.photoNote}
                title={copy.photoTitle}
              >
                <ActionSheetChoice label={copy.share} />
                <ActionSheetChoice label={copy.remove} variant="destructive" />
                <ActionSheetChoice disabled label={copy.keep} />
              </ActionSheetGroup>
              <ActionSheetCancel label={copy.cancel} />
            </ActionSheetPanel>
          </ActionSheet>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
