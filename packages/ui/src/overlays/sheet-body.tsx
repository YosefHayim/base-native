import {
  type ComponentRef,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type StyleProp,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native'
import { pickFieldScroll } from './sheet-rules'
import { useSheetPanel } from './sheet-shared'

export interface SheetBodyProps {
  children: ReactNode
  scrollable?: boolean
  style?: StyleProp<ViewStyle>
}

interface SheetBodyAreaProps extends SheetBodyProps {
  contentStyle: StyleProp<ViewStyle>
  // The room under the last line of a scrolling body.
  endRoom: number
  // The look the app gives, which wins over the others.
  ownStyle: StyleProp<ViewStyle>
}

export function SheetBodyArea({
  children,
  scrollable = true,
  style,
  contentStyle,
  endRoom,
  ownStyle,
}: SheetBodyAreaProps) {
  const { bodyInset, isKeyboardUp, tellHasBody } = useSheetPanel()

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolledByRef = useRef(0)

  useLayoutEffect(
    function tellPanel() {
      tellHasBody(true)

      return function forgetBody() {
        tellHasBody(false)
      }
    },
    [tellHasBody],
  )

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledByRef.current = event.nativeEvent.contentOffset.y
  }

  // The keyboard makes the body shorter, which can push the focused field out
  // of view.
  function keepFieldInView(event: LayoutChangeEvent) {
    if (isKeyboardUp == false) {
      return
    }

    const bodyHeight = event.nativeEvent.layout.height
    const focusedField = TextInput.State.currentlyFocusedInput()
    const scrolledContent = scrollRef.current?.getInnerViewRef()

    if (focusedField == null || scrolledContent == null) {
      return
    }

    focusedField.measureLayout(
      scrolledContent,
      function scrollToField(_fieldLeft, fieldTop, _fieldWidth, fieldHeight) {
        const nextScroll = pickFieldScroll({
          fieldTop,
          fieldHeight,
          bodyHeight,
          scrolledBy: scrolledByRef.current,
        })

        scrollRef.current?.scrollTo({ y: nextScroll, animated: false })
      },
    )
  }

  if (scrollable == false) {
    return (
      <View style={[style, { paddingBottom: bodyInset }, ownStyle]}>
        {children}
      </View>
    )
  }

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        contentStyle,
        { paddingBottom: endRoom + bodyInset },
      ]}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      style={[style, ownStyle]}
      onLayout={keepFieldInView}
      onScroll={rememberScroll}
    >
      {children}
    </ScrollView>
  )
}
