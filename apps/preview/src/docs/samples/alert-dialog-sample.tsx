import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/alert-dialog.json'

import { FittedSample } from './sample-frame'
import { StillAlertCard, StillNote, StillTitle } from './still-parts'

export function AlertDialogSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <StillAlertCard>
        <StillTitle>{copy.dialogTitle}</StillTitle>
        <StillNote>{copy.dialogDescription}</StillNote>
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="sm"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.action}
            size="sm"
            variant="destructive"
          />
        </View>
      </StillAlertCard>
    </FittedSample>
  )
}

const sampleWidth = 280
const sampleHeight = 184

const looks = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: design.actionGap,
  },
})
