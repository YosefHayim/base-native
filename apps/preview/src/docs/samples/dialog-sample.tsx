import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/dialog.json'

import { FittedSample } from './sample-frame'
import { StillCard, StillNote, StillTitle } from './still-parts'

export function DialogSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <StillCard>
        <View style={looks.heading}>
          <StillTitle>{copy.cardTitle}</StillTitle>
          <StillNote>{copy.close}</StillNote>
        </View>
        <StillNote>{copy.message}</StillNote>
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="small"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.save}
            size="small"
            variant="primary"
          />
        </View>
      </StillCard>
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
    gap: theme.actionGap,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.actionGap,
  },
})
