import { type KeyboardEvent, type MouseEvent, useEffect, useRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import type { ChatInputInstance } from 'touchmade/chat-input'
import { createDesign, design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { useIsPhone } from '@/docs/window/use-is-phone'
import { usePlaceAboveKeyboard } from '@/docs/window/use-place-above-keyboard'

import { Conversation } from './conversation'
import { useChat } from './use-chat'
import { words } from './words'

export interface AssistantWindowProps {
  isOpen: boolean
  onClose: () => void
  onSearch: () => void
}

// Large enough for a thumb, and letters that no phone zooms in on.
const thumbDesign = createDesign({ density: 'roomy' })
const pointerDesign = createDesign()

// In the corner of a wide window, and a whole sheet on a phone.
export function AssistantWindow({
  isOpen,
  onClose,
  onSearch,
}: AssistantWindowProps) {
  const chat = useChat()
  const themeMode = usePageTheme()
  const isPhone = useIsPhone()
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<ChatInputInstance>(null)

  usePlaceAboveKeyboard()

  useEffect(
    function showOrHide() {
      if (isOpen == false) {
        return
      }

      const openDialog = dialog.current

      // On a phone the page behind can't be reached, and the keyboard waits
      // until somebody touches the field.
      if (isPhone) {
        openDialog?.showModal()
        openDialog?.focus({ preventScroll: true })
      } else {
        openDialog?.show()
        field.current?.focus()
      }

      return function hideDialog() {
        openDialog?.close()
      }
    },
    [isOpen, isPhone],
  )

  // Whoever follows a link on a phone wants to see that page.
  function uncoverNewPage(event: MouseEvent<HTMLDialogElement>) {
    const isOnLink =
      event.target instanceof Element && event.target.closest('a') != null

    if (isPhone && isOnLink) {
      onClose()
    }
  }

  // The back button of a phone closes the dialog without asking us. Our own
  // closing ends here too, but then the window isn't open any more.
  function followBrowser() {
    if (isOpen && dialog.current?.open == false) {
      onClose()
    }
  }

  function closeWithEscape(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key == 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <dialog
      aria-label={words.title}
      className="assistant-window"
      ref={dialog}
      tabIndex={-1}
      // The links keep the press to themselves, so the window looks first.
      onClickCapture={uncoverNewPage}
      onClose={followBrowser}
      onKeyDown={closeWithEscape}
    >
      <DesignProvider
        colorMode={themeMode}
        design={isPhone ? thumbDesign : pointerDesign}
      >
        <View style={styles.head}>
          <Icon height={20} name="chat" width={20} />
          <Text role="heading" style={styles.title}>
            {words.title}
          </Text>
          <Button
            entrance="none"
            icon={<Icon height={18} name="close" width={18} />}
            label={words.close}
            size="icon"
            variant="ghost"
            onPress={onClose}
          />
        </View>

        <Conversation chat={chat} fieldRef={field} onSearch={onSearch} />
      </DesignProvider>
    </dialog>
  )
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  title: {
    flex: 1,
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '600',
  },
})
