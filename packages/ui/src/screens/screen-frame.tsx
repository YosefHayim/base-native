import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design/design'
import { TOUCH_SIDE } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSharedWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon/icon'
import { Text } from '../words-and-labels/text/text'
import { useKeyboardFit } from './keyboard-fit'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'

export interface ScreenFrameProps {
  // Without it, the screen draws its own title.
  title?: string
  line?: string | undefined
  // Stands above the title: a logo or a drawing.
  picture?: ReactNode
  children?: ReactNode
  // Stays above the keyboard: the main button and what belongs to it.
  footer?: ReactNode
  words?: SomeWords<Pick<SharedWords, 'back'>>
  // A cross for a screen that came up over another one.
  backSign?: 'back' | 'close'
  onBack?: (() => void) | undefined
  // Stands at the end of the bar, such as Skip or Edit.
  action?: ReactNode
  // The middle is for empty, offline, failed and finished moments. Forms, lists
  // and texts to read start at the top.
  placement?: 'start' | 'middle'
  // In the middle: true once the words grew, so the title doesn't move up.
  keepsPlace?: boolean | undefined
  // When it changes, the screen starts at its top again.
  pageId?: string
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

interface BackButtonProps {
  label: string
  sign: 'back' | 'close'
  onPress: () => void
}

export function ScreenFrame({
  title,
  line,
  picture,
  children,
  footer,
  words: passedWords,
  backSign = 'back',
  onBack,
  action,
  placement = 'start',
  keepsPlace,
  pageId,
  insets = NO_INSETS,
  style,
}: ScreenFrameProps) {
  const styles = useStyles(createStyles)
  const words = useSharedWords(passedWords)
  const scrollView = useRef<ScrollViewInstance>(null)
  const heights = useRef({ room: 0, content: 0, scrolled: 0 })
  const [hasMoreBelow, setHasMoreBelow] = useState(false)
  const [screenSize, setScreenSize] = useState('')
  const isMoment = placement == 'middle'
  // Screens with steps keep it, so a title never jumps when "back" appears. An
  // empty bar would push a moment out of the middle.
  const hasStepsBar = isMoment == false && pageId != null
  const hasBar = onBack != null || action != null || hasStepsBar
  const { bottomRoom } = useKeyboardFit(insets.bottom)

  const lookBelow = useCallback(function lookBelow() {
    const { room, content, scrolled } = heights.current

    // Phones round heights, so less than a point is nothing.
    setHasMoreBelow(content - room - scrolled > 1)
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page is the only reason to go back to the top.
  useEffect(
    function startAtTheTop() {
      scrollView.current?.scrollTo({ y: 0, animated: false })
      heights.current.scrolled = 0
      lookBelow()
    },
    [pageId, lookBelow],
  )

  function measureScreen({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    if (keepsPlace != null) {
      setScreenSize(`${width} × ${height}`)
    }
  }

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    heights.current.room = nativeEvent.layout.height
    lookBelow()
  }

  function measureContent(_width: number, height: number) {
    heights.current.content = height
    lookBelow()
  }

  function followScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    heights.current.scrolled = nativeEvent.contentOffset.y
    lookBelow()
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop: insets.top }, style]}
      onLayout={measureScreen}
    >
      {hasBar && (
        <View style={styles.bar}>
          {onBack != null && (
            <BackButton label={words.back} sign={backSign} onPress={onBack} />
          )}
          {action != null && <View style={styles.action}>{action}</View>}
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isMoment && styles.momentContent,
        ]}
        keyboardShouldPersistTaps="handled"
        ref={scrollView}
        scrollEventThrottle={16}
        style={styles.scroll}
        onContentSizeChange={measureContent}
        onLayout={measureRoom}
        onScroll={followScroll}
      >
        {isMoment && (
          <ScreenMoment
            keepsPlace={keepsPlace}
            screenSize={screenSize}
            line={line}
            picture={picture}
            title={title}
          >
            {children}
          </ScreenMoment>
        )}

        {isMoment == false && picture}

        {isMoment == false && title != null && (
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {line != null && <Text style={styles.line}>{line}</Text>}
          </View>
        )}

        {isMoment == false && children}
      </ScrollView>

      {footer != null && (
        <View style={[styles.moreLine, hasMoreBelow && styles.shownMoreLine]} />
      )}

      {footer != null && (
        <View
          style={[styles.footer, { paddingBottom: bottomRoom + FOOTER_GAP }]}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

function BackButton({ label, sign, onPress }: BackButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let icon: IconName = 'chevron-left'

  if (isRightToLeft) {
    icon = 'chevron-right'
  }

  if (sign == 'close') {
    icon = 'close'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.back}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
    </Pressable>
  )
}

const SIDE_GAP = 24
const FOOTER_GAP = 16
const WIDEST_CONTENT = 440

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    action: {
      marginStart: 'auto',
    },
    back: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 28,
      paddingTop: 12,
      paddingBottom: 24,
      paddingHorizontal: SIDE_GAP,
    },
    // The same room above and below, or the middle isn't the middle.
    momentContent: {
      paddingBottom: 12,
    },
    heading: {
      gap: 8,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    // Says that more stands below the footer.
    moreLine: {
      height: StyleSheet.hairlineWidth,
    },
    shownMoreLine: {
      backgroundColor: design.border,
    },
    footer: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 12,
      paddingTop: 12,
      paddingHorizontal: SIDE_GAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
