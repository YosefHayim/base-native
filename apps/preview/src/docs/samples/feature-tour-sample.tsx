import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/feature-tour.json'

import { FittedSample } from './sample-frame'
import { StillCard, StillNote, StillTitle } from './still-parts'

export function FeatureTourSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <View style={looks.tour}>
        <View style={looks.part}>
          <Button entrance="none" label={copy.showcase.create} size="sm" />
        </View>

        <StillCard>
          <StillTitle>{copy.showcase.steps.create.title}</StillTitle>
          <StillNote>{copy.showcase.steps.create.text}</StillNote>
        </StillCard>
      </View>
    </FittedSample>
  )
}

const sampleWidth = 280
const sampleHeight = 190

const looks = StyleSheet.create({
  tour: {
    alignItems: 'center',
    gap: 14,
  },
  part: {
    padding: 6,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    boxShadow: `0 0 0 2px ${design.ring}`,
  },
})
