import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { StyleSheet, Text, View, type ViewInstance } from 'react-native'
import { useDesign } from 'touchmade/design-provider'

import type { FileDropProps } from './file-drop'

function hasFiles(transfer: DataTransfer | null): transfer is DataTransfer {
  return transfer?.types.includes('Files') == true
}

// Takes files that somebody drags here or pastes.
export function FileDrop({ hint, onFiles, children }: FileDropProps) {
  const design = useDesign()
  const place = useRef<ViewInstance>(null)
  const [isOver, setIsOver] = useState(false)

  const takeFiles = useEffectEvent(function takeFiles(transfer: DataTransfer) {
    onFiles([...transfer.files])
  })

  useEffect(function watchDragsAndPastes() {
    // In a browser every box is one of its own elements.
    if (place.current instanceof HTMLElement == false) {
      return
    }

    const box: HTMLElement = place.current

    function isInside(event: Event) {
      return event.composedPath().includes(box)
    }

    // Without this, a file that lands beside the phone replaces the page.
    function followDrag(event: DragEvent) {
      if (hasFiles(event.dataTransfer)) {
        event.preventDefault()
        setIsOver(isInside(event))
      }
    }

    function drop(event: DragEvent) {
      if (hasFiles(event.dataTransfer) == false) {
        return
      }

      event.preventDefault()
      setIsOver(false)

      if (isInside(event)) {
        takeFiles(event.dataTransfer)
      }
    }

    function leaveWindow(event: DragEvent) {
      if (event.relatedTarget == null) {
        setIsOver(false)
      }
    }

    function paste(event: ClipboardEvent) {
      if (hasFiles(event.clipboardData)) {
        event.preventDefault()
        takeFiles(event.clipboardData)
      }
    }

    document.addEventListener('dragover', followDrag)
    document.addEventListener('dragleave', leaveWindow)
    document.addEventListener('drop', drop)
    box.addEventListener('paste', paste)

    return function stopWatching() {
      document.removeEventListener('dragover', followDrag)
      document.removeEventListener('dragleave', leaveWindow)
      document.removeEventListener('drop', drop)
      box.removeEventListener('paste', paste)
    }
  }, [])

  return (
    <View ref={place} style={styles.place}>
      {children}

      {isOver && (
        <View
          pointerEvents="none"
          style={[
            styles.over,
            {
              borderColor: design.foreground,
              backgroundColor: design.background,
            },
          ]}
        >
          <Text style={[styles.hint, { color: design.foreground }]}>
            {hint}
          </Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    flex: 1,
    minHeight: 0,
  },
  over: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 10,
    borderWidth: 2,
    borderRadius: 24,
    borderStyle: 'dashed',
    opacity: 0.94,
  },
  hint: {
    fontSize: 18,
    fontWeight: '600',
  },
})
