import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { NoticeBar } from 'touchmade/notice-bar'

import copy from '@/copy/notice-bar.json'

export function NoticeBarCardPicture() {
  return (
    <View style={styles.stack}>
      <NoticeBar
        entrance="none"
        icon="check"
        message={copy.successMessage}
        variant="success"
      />
      <NoticeBar
        entrance="none"
        icon="warning"
        message={copy.warningMessage}
        variant="warning"
      />
    </View>
  )
}

const noticeCardPictureWidth = 224

const styles = StyleSheet.create({
  stack: {
    width: noticeCardPictureWidth,
    gap: design.actionGap,
  },
})
