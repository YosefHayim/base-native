import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Toast, ToastDescription, ToastIcon, ToastTitle } from 'touchmade/toast'

import copy from '@/copy/toast.json'

export function ToastCardPicture() {
  return (
    <View style={looks.plate}>
      <Toast>
        <View style={looks.withIcon}>
          <ToastIcon />

          <View style={looks.lines}>
            <ToastTitle>{copy.defaultTitle}</ToastTitle>
            <ToastDescription>{copy.defaultDescription}</ToastDescription>
          </View>
        </View>
      </Toast>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: design.actionGap,
  },
  lines: {
    flexShrink: 1,
    gap: design.captionGap,
  },
})
