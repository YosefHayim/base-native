import { Pressable, StyleSheet } from 'react-native'
import { Icon } from 'touchmade/icon'

import en from '@/en.json'

import { CLOSE_LIST_ID, closeList } from './list-choice'

// Stands at the top of the list. A style rule shows it only where the list is
// beside the page, and not a drawer over it.
export function ListCloseButton() {
  return (
    <Pressable
      accessibilityLabel={en.listClose}
      id={CLOSE_LIST_ID}
      role="button"
      style={styles.button}
      onPress={closeList}
    >
      <Icon
        color="mutedForeground"
        height={16}
        name="chevron-left"
        width={16}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    display: 'none',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
})
