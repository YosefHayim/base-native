import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/dialog.json'

import { FittedSample } from './sample-frame'
import { StillDialogCard, StillNote, StillTitle } from './still-parts'

export function DialogSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <StillDialogCard>
        <View style={looks.heading}>
          <StillTitle>{copy.cardTitle}</StillTitle>
          <StillNote>{copy.close}</StillNote>
        </View>
        <StillNote>{copy.message}</StillNote>
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="sm"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.save}
            size="sm"
            variant="primary"
          />
        </View>
      </StillDialogCard>
    </FittedSample>
  )
}

const sampleWidth = 280
const sampleHeight = 184

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: design.actionGap,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: design.actionGap,
  },
})
