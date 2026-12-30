import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  FloatingToolbar,
  type FloatingToolGroup,
} from 'touchmade/floating-toolbar'

import copy from '@/copy/floating-toolbar.json'

export function FloatingToolbarCardPicture() {
  return (
    <View style={styles.page}>
      <View style={styles.line} />
      <View style={styles.markedLine} />
      <View style={[styles.line, styles.shortLine]} />

      <FloatingToolbar
        defaultValue="pencil"
        entrance="none"
        groups={GROUPS}
        style={styles.toolbar}
      />
    </View>
  )
}

function stayStill() {}

const GROUPS: FloatingToolGroup[] = [
  {
    id: 'draw',
    tools: [
      { id: 'pencil', label: copy.pencil, icon: 'edit' },
      { id: 'comment', label: copy.comment, icon: 'comment' },
    ],
  },
  {
    id: 'history',
    tools: [{ id: 'undo', label: copy.undo, icon: 'undo', onPress: stayStill }],
  },
]

const styles = StyleSheet.create({
  page: {
    width: 216,
    height: 150,
    gap: 12,
    padding: 12,
  },
  line: {
    height: 8,
    borderRadius: 4,
    backgroundColor: design.secondary,
  },
  markedLine: {
    height: 8,
    borderRadius: 4,
    backgroundColor: design.secondaryPressed,
  },
  shortLine: {
    width: '64%',
  },
  toolbar: {
    bottom: 14,
  },
})
