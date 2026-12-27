import { design } from 'base-native/design'
import { Slot } from 'expo-router'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { PreviewCanvas } from '@/pages/preview-canvas'

export default function PreviewLayout() {
  return (
    <SafeAreaView style={looks.safe}>
      <PreviewCanvas>
        <Slot />
      </PreviewCanvas>
    </SafeAreaView>
  )
}

const looks = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: design.background,
  },
})
