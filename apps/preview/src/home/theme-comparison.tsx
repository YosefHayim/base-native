import type { ThemeMode } from 'base-native/theme-toggle'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { docsColors } from '../docs/docs-colors'
import { ThemeScope } from '../docs/theme-scope'
import { ButtonShowcase } from '../pages/button-showcase'
import { SwitchShowcase } from '../pages/switch-showcase'

const windowWidthForTwoColumns = 768

interface ThemeSideProps {
  themeMode: ThemeMode
}

export function ThemeComparison() {
  const viewport = useWindowDimensions()
  const isStacked = viewport.width < windowWidthForTwoColumns

  return (
    <View style={[looks.comparison, isStacked && looks.stackedComparison]}>
      <ThemeSide themeMode="light" />
      <ThemeSide themeMode="dark" />
    </View>
  )
}

function ThemeSide({ themeMode }: ThemeSideProps) {
  return (
    <ThemeScope themeMode={themeMode}>
      <View style={looks.side}>
        <SwitchShowcase />
        <ButtonShowcase />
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
    gap: 24,
    paddingHorizontal: 20,
    paddingVertical: 72,
    backgroundColor: docsColors.stage,
  },
})
