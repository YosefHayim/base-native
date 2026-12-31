import { useEffect } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/theme/docs-colors'
import { isForThePage } from '@/docs/window/page-keys'
import { listMargin } from '@/docs/window/window-widths'
import en from '@/en.json'

import {
  CLOSE_LIST_ID,
  closeList,
  hasListColumn,
  isListClosed,
  LIST_KEY,
  OPEN_LIST_ID,
  openList,
} from './list-choice'
import { LIST_BUTTON_SIDE } from './list-rules'

// Stands where a closed list was. Style rules show it only then.
export function ListOpenButton() {
  useEffect(listenForListKey, [])

  return (
    <Pressable
      accessibilityLabel={en.listOpen}
      id={OPEN_LIST_ID}
      role="button"
      style={styles.button}
      onPress={openList}
    >
      <Icon height={18} name="chevron-right" width={18} />
    </Pressable>
  )
}

// The key [ closes and opens the list, as the two buttons do.
function listenForListKey() {
  if (typeof document == 'undefined') {
    return
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key != LIST_KEY || hasListColumn() == false) {
      return
    }

    // Keys on a button are left to the button. These two are the exception,
    // because after a press the keyboard stands on one of them.
    const isOnListButton =
      document.activeElement?.id == OPEN_LIST_ID ||
      document.activeElement?.id == CLOSE_LIST_ID

    if (isForThePage(event) == false && isOnListButton == false) {
      return
    }

    event.preventDefault()

    if (isListClosed()) {
      openList()

      return
    }

    closeList()
  }

  document.addEventListener('keydown', handleKey)

  return function stopListening() {
    document.removeEventListener('keydown', handleKey)
  }
}

const styles = StyleSheet.create({
  button: {
    display: 'none',
    position: 'absolute',
    top: listMargin,
    start: listMargin,
    zIndex: 20,
    width: LIST_BUTTON_SIDE,
    height: LIST_BUTTON_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
  },
})
