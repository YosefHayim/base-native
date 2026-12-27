import { createTheme } from 'base-native/theme'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { ComponentWall } from '@/home/component-wall'
import { Devices } from '@/home/devices'
import { Ending } from '@/home/ending'
import { Facts } from '@/home/facts'
import { FrontFooter } from '@/home/front-footer'
import { GroupBrowser } from '@/home/group-browser'
import { Opening } from '@/home/opening'
import { OwnTheFile } from '@/home/own-the-file'
import { ShownTheme } from '@/home/shown-theme'
import { firstThemeChoices, ThemeBar } from '@/home/theme-bar'

export function HomeScreen() {
  const [choices, setChoices] = useState(firstThemeChoices)
  const { brand, corners } = choices

  const chosenTheme = useMemo(
    function createChosenTheme() {
      return createTheme({ brand, corners })
    },
    [brand, corners],
  )

  return (
    <View style={looks.page}>
      <Opening />

      <View id="front-wall-section" style={looks.wallSection}>
        <ShownTheme theme={chosenTheme}>
          <ComponentWall />
        </ShownTheme>
        <ThemeBar choices={choices} onChoicesChange={setChoices} />
      </View>

      <GroupBrowser shownTheme={chosenTheme} />
      <OwnTheFile shownTheme={chosenTheme} />
      <Devices shownTheme={chosenTheme} />
      <Facts choices={choices} shownTheme={chosenTheme} />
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
