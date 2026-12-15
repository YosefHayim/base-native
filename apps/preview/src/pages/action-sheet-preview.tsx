import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'base-native/action-sheet'
import { theme } from 'base-native/theme'
import { useEffect } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/action-sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const TRIGGER_BORDER_WIDTH = 1
const NO_ENTRANCE = 'none' as const

export function ActionSheetPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.panelNote} title={copy.panelTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="full">
          <ActionSheet entrance={NO_ENTRANCE} open>
            <ActionSheetPanel isDocked>
              <ActionSheetGroup
                description={copy.photoNote}
                title={copy.photoTitle}
              >
                <ActionSheetChoice label={copy.share} />
                <ActionSheetChoice label={copy.remove} tone="destructive" />
                <ActionSheetChoice isDisabled label={copy.keep} />
              </ActionSheetGroup>
              <ActionSheetCancel label={copy.cancel} />
            </ActionSheetPanel>
          </ActionSheet>
        </SampleCase>

        <SampleCase api={copy.closedApi} name={copy.closedName} span="third">
          <ActionSheet entrance={NO_ENTRANCE}>
            <ActionSheetTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.trigger}</Text>
            </ActionSheetTrigger>

            <ActionSheetPanel>
              <ActionSheetGroup
                description={copy.photoNote}
                title={copy.photoTitle}
              >
                <ActionSheetChoice label={copy.share} />
                <ActionSheetChoice label={copy.remove} tone="destructive" />
                <ActionSheetChoice isDisabled label={copy.keep} />
              </ActionSheetGroup>
              <ActionSheetCancel label={copy.cancel} />
            </ActionSheetPanel>
          </ActionSheet>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: TRIGGER_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
