import type { ComponentRef, Ref } from 'react'
import { Text, type TextProps, View, type ViewProps } from 'react-native'

import type { WindowLook } from './window-look'
import { useWindowLooks, WindowRules } from './window-rules'

// The names in a look must also exist in CSS, such as paddingInline and not
// paddingHorizontal. The widest window comes first.
interface WindowBoxProps extends ViewProps {
  id: string
  ref?: Ref<ComponentRef<typeof View>>
  windowLooks: readonly WindowLook[]
}

interface WindowTextProps extends TextProps {
  id: string
  windowLooks: readonly WindowLook[]
}

export function WindowBox({
  id,
  windowLooks,
  style,
  ...viewProps
}: WindowBoxProps) {
  const matchingLooks = useWindowLooks(windowLooks)

  return (
    <>
      <WindowRules id={id} windowLooks={windowLooks} />
      <View {...viewProps} id={id} style={[style, matchingLooks]} />
    </>
  )
}

export function WindowText({
  id,
  windowLooks,
  style,
  ...textProps
}: WindowTextProps) {
  const matchingLooks = useWindowLooks(windowLooks)

  return (
    <>
      <WindowRules id={id} windowLooks={windowLooks} />
      <Text {...textProps} id={id} style={[style, matchingLooks]} />
    </>
  )
}
