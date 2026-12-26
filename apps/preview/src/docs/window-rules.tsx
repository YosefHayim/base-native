import { useWindowDimensions } from 'react-native'

import type { WindowLook, WindowRulesProps } from './window-look'

// A phone knows its window before the first drawing, so there the looks are
// part of the style. Only the web needs rules.
export function WindowRules(_props: WindowRulesProps) {
  return null
}

export function useWindowLooks(windowLooks: readonly WindowLook[]) {
  const { width } = useWindowDimensions()

  const matchingLooks = windowLooks.filter(function isWindowBelow(windowLook) {
    return width < windowLook.below
  })

  return matchingLooks.map(function readLook(windowLook) {
    return windowLook.look
  })
}
