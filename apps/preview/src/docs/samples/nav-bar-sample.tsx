import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { NavBar } from 'touchmade/nav-bar'

import copy from '@/copy/nav-bar.json'

import { FittedSample } from './sample-frame'

export function NavBarSample() {
  return (
    <FittedSample
      sampleHeight={navBarSampleHeight}
      sampleWidth={navBarSampleWidth}
    >
      <View style={looks.plate}>
        <NavBar
          backLabel={copy.back}
          entrance="none"
          title={copy.messageTitle}
          trailingLabel={copy.edit}
        />
      </View>
    </FittedSample>
  )
}

// Both ends of the bar take 112, so a narrower bar leaves no room for a title.
const navBarSampleWidth = 300
const navBarSampleHeight = 46

const looks = StyleSheet.create({
  plate: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
})
