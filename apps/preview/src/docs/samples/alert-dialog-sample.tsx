import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/alert-dialog.json'

import { FittedSample } from './sample-frame'
import { StillCard, StillNote, StillTitle } from './still-parts'

export function AlertDialogSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <StillCard>
        <StillTitle>{copy.dialogTitle}</StillTitle>
        <StillNote>{copy.dialogDescription}</StillNote>
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="small"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.action}
            size="small"
            variant="destructive"
          />
        </View>
      </StillCard>
    </FittedSample>
  )
}

const sampleWidth = 280
const sampleHeight = 184

const looks = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.actionGap,
  },
})
