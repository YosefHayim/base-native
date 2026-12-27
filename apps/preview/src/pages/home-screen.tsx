import { createDesign } from 'base-native/design'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { ComponentWall } from '@/home/component-wall'
import { DesignBar, firstDesignChoices } from '@/home/design-bar'
import { Devices } from '@/home/devices'
import { Ending } from '@/home/ending'
import { Facts } from '@/home/facts'
import { FrontFooter } from '@/home/front-footer'
import { GroupBrowser } from '@/home/group-browser'
import { Opening } from '@/home/opening'
import { OwnTheFile } from '@/home/own-the-file'
import { ShownDesign } from '@/home/shown-design'

export function HomeScreen() {
  const [choices, setChoices] = useState(firstDesignChoices)
  const { brand, corners } = choices

  const chosenDesign = useMemo(
    function createChosenDesign() {
      return createDesign({ brand, corners })
    },
    [brand, corners],
  )

  return (
    <View style={looks.page}>
      <Opening />

      <View id="front-wall-section" style={looks.wallSection}>
        <ShownDesign design={chosenDesign}>
          <ComponentWall />
        </ShownDesign>
        <DesignBar choices={choices} onChoicesChange={setChoices} />
      </View>

      <GroupBrowser shownDesign={chosenDesign} />
      <OwnTheFile shownDesign={chosenDesign} />
      <Devices shownDesign={chosenDesign} />
      <Facts choices={choices} shownDesign={chosenDesign} />
      <Ending />
      <FrontFooter />
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
  },
  wallSection: {
    overflow: 'hidden',
  },
})
