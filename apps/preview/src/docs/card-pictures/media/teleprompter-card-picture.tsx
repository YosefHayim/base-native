import { StyleSheet } from 'react-native'
import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'

export function TeleprompterCardPicture() {
  return <Teleprompter size="sm" style={styles.prompter} text={copy.speech} />
}

const styles = StyleSheet.create({
  prompter: {
    width: 260,
    height: 250,
  },
})
