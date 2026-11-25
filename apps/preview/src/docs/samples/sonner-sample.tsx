import { Toast, ToastTitle } from 'base-native/toast'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/sonner.json'

export function SonnerSample() {
  return (
    <View style={looks.plate}>
      <Toast>
        <ToastTitle>{copy.plainMessage}</ToastTitle>
      </Toast>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
