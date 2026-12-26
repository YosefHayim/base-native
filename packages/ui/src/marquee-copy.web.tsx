import { type ComponentRef, useEffect, useRef } from 'react'
import { View } from 'react-native'

import type { MarqueeCopyProps } from './marquee-copy'

interface PressableElement {
  tabIndex: number
}

interface SearchableElement {
  querySelectorAll: (selector: string) => Iterable<PressableElement>
}

// A copy can still be pressed with a mouse, but the Tab key passes it by. The
// first row already has every link.
export function MarqueeCopy({ children, style }: MarqueeCopyProps) {
  const copyRef = useRef<ComponentRef<typeof View>>(null)

  useEffect(function skipWithTheTabKey() {
    const copy: unknown = copyRef.current

    if (isSearchable(copy) == false) {
      return
    }

    for (const element of copy.querySelectorAll(TAB_STOPS)) {
      element.tabIndex = -1
    }
  })

  return (
    <View aria-hidden ref={copyRef} style={style}>
      {children}
    </View>
  )
}

const TAB_STOPS = 'a, button, input, select, textarea, [tabindex="0"]'

function isSearchable(copy: unknown): copy is SearchableElement {
  return (
    typeof copy == 'object' &&
    copy != null &&
    'querySelectorAll' in copy &&
    typeof copy.querySelectorAll == 'function'
  )
}
