import { NoticeBar } from 'base-native/notice-bar'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/notice-bar.json'

export function NoticeBarSample() {
  return (
    <View style={looks.stack}>
      <NoticeBar
        entrance="none"
        icon="check"
        message={copy.successMessage}
        tone="success"
      />
      <NoticeBar
        entrance="none"
        icon="warning"
        message={copy.warningMessage}
        tone="warning"
      />
    </View>
  )
}

const noticeSampleWidth = 224

const looks = StyleSheet.create({
  stack: {
    width: noticeSampleWidth,
    gap: theme.actionGap,
  },
})
