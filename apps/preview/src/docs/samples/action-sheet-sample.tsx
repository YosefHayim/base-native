import { StyleSheet, View } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
} from 'touchmade/action-sheet'
import { design } from 'touchmade/design'

import copy from '@/copy/action-sheet.json'

import { FittedSample } from './sample-frame'

export function ActionSheetSample() {
  return (
    <FittedSample
      sampleHeight={actionSheetSampleHeight}
      sampleWidth={actionSheetSampleWidth}
    >
      <ActionSheet entrance="none">
        <View style={looks.sheet}>
          <ActionSheetGroup>
            <ActionSheetChoice label={copy.share} />
            <ActionSheetChoice label={copy.remove} variant="destructive" />
          </ActionSheetGroup>
          <ActionSheetCancel label={copy.cancel} />
        </View>
      </ActionSheet>
    </FittedSample>
  )
}

const actionSheetSampleWidth = 224
const actionSheetSampleHeight = 180

const looks = StyleSheet.create({
  sheet: {
    height: actionSheetSampleHeight,
    justifyContent: 'flex-end',
    gap: design.actionGap,
    padding: design.actionGap,
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
})
