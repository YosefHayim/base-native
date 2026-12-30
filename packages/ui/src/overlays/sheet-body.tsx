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
  StyleSheet,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { pickFieldScroll } from './sheet-rules'
import { useSheetPanel } from './sheet-shared'

interface SheetBodyProps {
  children: ReactNode
  scrollable?: boolean
  style?: StyleProp<ViewStyle>
}

// The part between the header and the footer. It takes the room that is left.
export function SheetBody({
  children,
  scrollable = true,
  style,
}: SheetBodyProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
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
      <View style={[styles.body, { paddingBottom: bodyInset }, style]}>
        {children}
      </View>
    )
  }

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        styles.scrolledContent,
        { paddingBottom: design.dialogGap + bodyInset },
      ]}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      style={[styles.body, style]}
      onLayout={keepFieldInView}
      onScroll={rememberScroll}
    >
      {children}
    </ScrollView>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // As wide as the sheet, so a list runs from edge to edge.
    body: {
      flexGrow: 1,
      flexShrink: 1,
      marginHorizontal: -design.dialogPadding,
    },
    scrolledContent: {
      paddingHorizontal: design.dialogPadding,
    },
  })

  return styles
}

prepareStyles(createStyles)
