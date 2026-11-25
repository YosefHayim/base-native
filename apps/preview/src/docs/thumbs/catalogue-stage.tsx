import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const stageHeight = 168

interface CatalogueStageProps {
  children: ReactNode
}

export function CatalogueStage({ children }: CatalogueStageProps) {
  return (
    <View pointerEvents="none" style={looks.stage}>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: '100%',
    height: stageHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.accent,
  },
})
