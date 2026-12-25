import type { ThemeMode } from 'base-native/theme-toggle'
import { useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { docsColors } from '../docs/docs-colors'
import { ThemeScope } from '../docs/theme-scope'
import { firstStay } from './first-stay'
import { type Stay, StayScreen } from './stay-screen'

const windowWidthForTwoColumns = 768

interface ThemeSideProps {
  themeMode: ThemeMode
  stay: Stay
  onStayChange: (stay: Stay) => void
}

export function ThemeComparison() {
  const [stay, setStay] = useState(firstStay)

  const viewport = useWindowDimensions()
  const isStacked = viewport.width < windowWidthForTwoColumns

  return (
    <View style={[looks.comparison, isStacked && looks.stackedComparison]}>
      <ThemeSide stay={stay} themeMode="light" onStayChange={setStay} />
      <ThemeSide stay={stay} themeMode="dark" onStayChange={setStay} />
    </View>
  )
}

function ThemeSide({ themeMode, stay, onStayChange }: ThemeSideProps) {
  function ignoreHover() {}

  return (
    <ThemeScope themeMode={themeMode}>
      <View style={looks.side}>
        <StayScreen
          markedFile={null}
          stay={stay}
          onFileHover={ignoreHover}
          onStayChange={onStayChange}
        />
      </View>
    </ThemeScope>
  )
}

const looks = StyleSheet.create({
  comparison: {
    width: '100%',
    flexDirection: 'row',
  },
  stackedComparison: {
    flexDirection: 'column',
  },
  side: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 72,
    backgroundColor: docsColors.stage,
  },
})
