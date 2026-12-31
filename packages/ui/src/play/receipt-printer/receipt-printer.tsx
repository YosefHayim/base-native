import { type ComponentRef, useEffect, useId, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { keepFinger } from '../../device/keep-finger'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Text } from '../../words-and-labels/text/text'
import {
  drawTear,
  drawZigzag,
  keepsPrintedLines,
  listCodeBars,
  type ReceiptLine,
  writeReceiptText,
} from './paper'

export type { ReceiptLine }

const englishWords = {
  tearOff: 'Tear off',
  tornOff: 'Torn off',
  // Only heard, with a screen reader.
  receipt: 'Receipt',
  printing: 'Printing',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    receiptPrinter: typeof englishWords
  }
}

// The parts of a browser's page element that a phone's types leave out.
interface TouchedScreen {
  touches: ArrayLike<{ clientY: number }>
  cancelable: boolean
  preventDefault: () => void
}

interface TouchedElement {
  addEventListener: (
    name: string,
    listener: (event: TouchedScreen) => void,
    options?: { passive: boolean },
  ) => void
  removeEventListener: (
    name: string,
    listener: (event: TouchedScreen) => void,
  ) => void
}

interface ReceiptPrinterProps {
  lines: readonly ReceiptLine[]
  printing?: boolean
  speed?: number
  onTear?: () => void
  label?: string
  words?: SomeWords<typeof englishWords>
  style?: StyleProp<ViewStyle>
}

interface RowProps {
  line: ReceiptLine
}

export function ReceiptPrinter({
  lines,
  printing = true,
  speed = 7,
  onTear,
  label,
  words: passedWords,
  style,
}: ReceiptPrinterProps) {
  const words = useWords('receiptPrinter', englishWords, {
    ...passedWords,
    receipt: label ?? passedWords?.receipt,
  })
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const content = JSON.stringify(lines)

  const [printedCount, setPrintedCount] = useState(0)
  const [tornContent, setTornContent] = useState<string | null>(null)
  const [rowBottoms, setRowBottoms] = useState<Record<string, number>>({})
  const [paper, setPaper] = useState({ width: 0, height: 0 })
  const reach = useAnimatedValue(0)
  const pull = useAnimatedValue(0)

  const pullStart = useRef({ pageX: 0, pageY: 0, content: '' })

  const paperView = useRef<ComponentRef<typeof View>>(null)
  const [seen, setSeen] = useState({ content, lines })

  if (seen.content != content) {
    const isSamePaper = keepsPrintedLines({
      before: seen.lines,
      after: lines,
      printedCount,
    })

    setSeen({ content, lines })
    setTornContent(null)

    // A torn or rewritten receipt is a new one, so it prints from the top.
    if (tornContent != null || isSamePaper == false) {
      setPrintedCount(0)
    }
  }

  const isStill = printing == false || isMotionReduced
  const isTorn = tornContent == content
  let shownCount = Math.min(printedCount, lines.length)

  if (isStill || isTorn) {
    shownCount = lines.length
  }

  const isComplete = shownCount == lines.length
  const lastShownLine = lines[shownCount - 1]
  let shownHeight = 0

  if (lastShownLine != null) {
    shownHeight = rowBottoms[lastShownLine.id] ?? 0
  }

  if (isComplete) {
    shownHeight = paper.height
  }

  useEffect(
    function printNextLine() {
      if (isStill || printedCount >= lines.length) {
        return
      }

      const timer = setTimeout(function advance() {
        setPrintedCount(printedCount + 1)
      }, 1000 / speed)

      return function stopPrinting() {
        clearTimeout(timer)
      }
    },
    [isStill, printedCount, lines.length, speed],
  )

  useEffect(
    function feedPaper() {
      const feeding = Animated.timing(reach, {
        toValue: shownHeight,
        duration: 70,
        useNativeDriver: false,
      })

      feeding.start()
    },
    [reach, shownHeight],
  )

  useEffect(
    function settlePaper() {
      let restingPlace = 0

      if (isTorn) {
        restingPlace = TORN_DROP
      }

      if (isMotionReduced) {
        pull.setValue(restingPlace)
        return
      }

      const settling = Animated.spring(pull, {
        toValue: restingPlace,
        speed: 14,
        bounciness: 6,
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()
    },
    [isTorn, isMotionReduced, pull],
  )

  let tilt = '0deg'

  // Free paper no longer hangs straight.
  if (isTorn) {
    tilt = '-1.5deg'
  }

  const pullMove = { transform: [{ translateY: pull }, { rotate: tilt }] }

  // An app that is still loading has no lines, so nothing to tear yet.
  const isPullable = isComplete && isTorn == false && lines.length > 0

  // A browser scrolls with a finger unless its movement is refused. Only a
  // finger that pulls finished paper down is refused.
  useEffect(
    function keepPullFromScrolling() {
      const node: unknown = paperView.current

      if (Platform.OS != 'web' || isTouchedElement(node) == false) {
        return
      }

      const element = node
      let startY = 0

      function rememberTouch(event: TouchedScreen) {
        startY = event.touches[0]?.clientY ?? 0
      }

      function refuseScroll(event: TouchedScreen) {
        const touchY = event.touches[0]?.clientY ?? 0

        if (isPullable && touchY > startY && event.cancelable) {
          event.preventDefault()
        }
      }

      element.addEventListener('touchstart', rememberTouch)
      element.addEventListener('touchmove', refuseScroll, { passive: false })

      return function letScroll() {
        element.removeEventListener('touchstart', rememberTouch)
        element.removeEventListener('touchmove', refuseScroll)
      }
    },
    [isPullable],
  )

  function tear() {
    if (isPullable == false) {
      return
    }

    setTornContent(content)
    setPrintedCount(lines.length)
    onTear?.()
  }

  function letGo() {
    if (isMotionReduced) {
      pull.setValue(0)
      return
    }

    Animated.spring(pull, {
      toValue: 0,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function rememberStart(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    pullStart.current = { pageX, pageY, content }

    return false
  }

  function isPullingDown(event: GestureResponderEvent) {
    const sideways = event.nativeEvent.pageX - pullStart.current.pageX
    const pulled = readPulled(event)

    return isPullable && pulled > 6 && pulled > Math.abs(sideways)
  }

  function readPulled(event: GestureResponderEvent) {
    return event.nativeEvent.pageY - pullStart.current.pageY
  }

  function followPull(event: GestureResponderEvent) {
    const pulled = Math.max(readPulled(event), 0)

    pull.setValue(Math.min(pulled * 0.4, 36))
  }

  function finishPull(event: GestureResponderEvent) {
    // Lines that changed under the finger were not seen, so they stay.
    const isSamePaper = pullStart.current.content == content

    if (isSamePaper && readPulled(event) >= TEAR_DISTANCE) {
      tear()
      return
    }

    letGo()
  }

  function keepTouch() {
    return false
  }

  const pullTouches = {
    onStartShouldSetResponderCapture: rememberStart,
    onMoveShouldSetResponder: isPullingDown,
    onResponderGrant: keepFinger,
    onResponderMove: followPull,
    onResponderRelease: finishPull,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }

  function rememberPaper(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setPaper({ width, height })
  }

  function rememberRow(id: string, bottom: number) {
    setRowBottoms(function addBottom(bottoms) {
      return { ...bottoms, [id]: bottom }
    })
  }

  let windowHeight: Animated.Value | undefined = reach

  if (isStill || isTorn) {
    windowHeight = undefined
  }

  let status = ''

  if (isComplete == false) {
    status = words.printing
  }

  if (isTorn) {
    status = words.tornOff
  }

  return (
    <View style={[styles.outside, style]}>
      <View style={styles.printer}>
        <View style={[styles.light, isComplete == false && styles.lightOn]} />
        <View style={styles.slot} />
      </View>

      <View
        ref={paperView}
        style={[styles.room, { minHeight: paper.height + EDGE_DEPTH }]}
      >
        <Animated.View style={pullMove} {...pullTouches}>
          {isTorn && <Edge path={drawTear} width={paper.width} />}

          <Animated.View
            style={[
              styles.window,
              isPullable && styles.pullable,
              windowHeight != null && { height: windowHeight },
            ]}
          >
            <View key={content} onLayout={rememberPaper} style={styles.sheet}>
              <View style={styles.veil} />
              {isTorn == false && <SlotShade />}

              <View
                aria-hidden={true}
                importantForAccessibility="no-hide-descendants"
                style={styles.rows}
              >
                {lines.map(function printRow(line) {
                  function measureRow(event: LayoutChangeEvent) {
                    const { y, height } = event.nativeEvent.layout

                    rememberRow(line.id, y + height + LINE_MARGIN)
                  }

                  return (
                    <View key={line.id} onLayout={measureRow}>
                      <Row line={line} />
                    </View>
                  )
                })}
              </View>
            </View>
          </Animated.View>

          {shownCount > 0 && <Edge path={drawZigzag} width={paper.width} />}
        </Animated.View>
      </View>

      {isComplete && (
        <Text style={styles.spoken}>
          {`${words.receipt}. ${writeReceiptText(lines)}`}
        </Text>
      )}

      <Text accessibilityLiveRegion="polite" style={styles.spoken}>
        {status}
      </Text>

      <View style={styles.under}>
        {isTorn && <Text style={styles.quiet}>{words.tornOff}</Text>}

        {isPullable && (
          <Pressable
            accessibilityRole="button"
            onPress={tear}
            style={styles.button}
          >
            <Text style={styles.buttonWords}>{words.tearOff}</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

function isTouchedElement(node: unknown): node is TouchedElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}

function Row({ line }: RowProps) {
  const styles = useStyles(createStyles)

  switch (line.kind) {
    case 'rule':
      return <View style={styles.rule} />

    case 'heading':
      return <Text style={[styles.ink, styles.heading]}>{line.label}</Text>

    case 'note':
      return <Text style={[styles.ink, styles.note]}>{line.label}</Text>

    case 'code':
      return <Code text={line.label} />

    default:
      return (
        <View style={styles.row}>
          <Text
            style={[
              styles.ink,
              styles.name,
              line.kind == 'total' && styles.total,
            ]}
          >
            {line.label}
          </Text>
          <Text style={[styles.ink, line.kind == 'total' && styles.total]}>
            {line.amount}
          </Text>
        </View>
      )
  }
}

function Code({ text }: { text: string }) {
  const styles = useStyles(createStyles)
  const bars = listCodeBars(text)
  const lastBar = bars[bars.length - 1]
  let codeWidth = 1

  if (lastBar != null) {
    codeWidth = lastBar.start + lastBar.width
  }

  return (
    <View style={styles.code}>
      <Svg
        height={34}
        preserveAspectRatio="none"
        viewBox={`0 0 ${codeWidth} 34`}
        width="80%"
      >
        {bars.map(function drawBar(bar) {
          return (
            <Rect
              fill={INK}
              height={34}
              key={bar.start}
              width={bar.width}
              x={bar.start}
            />
          )
        })}
      </Svg>
      <Text style={[styles.ink, styles.note]}>{text}</Text>
    </View>
  )
}

interface EdgeProps {
  path: typeof drawZigzag
  width: number
}

function Edge({ path, width }: EdgeProps) {
  const design = useDesign()

  if (width == 0) {
    return null
  }

  return (
    <Svg height={EDGE_DEPTH} width={width}>
      <Path
        d={path({ width, depth: EDGE_DEPTH })}
        fill={PAPER}
        stroke={design.border}
        strokeWidth={1}
      />
    </Svg>
  )
}

// The paper curves out of the slot, so its top lies in the printer's shadow.
function SlotShade() {
  const styles = useStyles(createStyles)
  const gradientId = useId()

  return (
    <View style={styles.shade}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={INK} stopOpacity={0.24} />
            <Stop offset="0.45" stopColor={INK} stopOpacity={0.05} />
            <Stop offset="1" stopColor={INK} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${gradientId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

// Paper stays paper in dark mode. The veil of page color over it dims it there.
const PAPER = '#fbfaf5'
const INK = '#1f1d1a'
const FADED_INK = '#6a665e'
const SLOT = '#161618'
// Not opacity 0: a phone's screen reader skips words that have none.
const UNSEEN_INK = 'transparent'

const EDGE_DEPTH = 7
const LINE_MARGIN = 9
const TEAR_DISTANCE = 56
const TORN_DROP = 14

function createStyles(design: Design) {
  const monospace = Platform.select({
    web: 'ui-monospace, Menlo, Consolas, monospace',
    ios: 'Menlo',
    default: 'monospace',
  })

  const styles = StyleSheet.create({
    outside: {
      width: 300,
      maxWidth: '100%',
      alignSelf: 'center',
      alignItems: 'center',
    },
    printer: {
      zIndex: 1,
      width: '100%',
      height: 40,
      justifyContent: 'flex-end',
      paddingBottom: 7,
      paddingStart: 14,
      paddingEnd: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 6px 12px -6px rgba(0, 0, 0, 0.3)',
    },
    light: {
      position: 'absolute',
      top: 11,
      end: 16,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: design.border,
    },
    lightOn: {
      backgroundColor: design.primary,
    },
    slot: {
      height: 7,
      borderRadius: 4,
      backgroundColor: SLOT,
      boxShadow: '0 1px 0 rgba(255, 255, 255, 0.25)',
    },
    // It starts in the middle of the slot.
    room: {
      zIndex: 2,
      width: '90%',
      marginTop: -11,
      userSelect: 'none',
    },
    window: {
      overflow: 'hidden',
      boxShadow: '0 8px 20px -8px rgba(0, 0, 0, 0.28)',
    },
    pullable: {
      cursor: 'pointer',
    },
    sheet: {
      flexShrink: 0,
      borderStartWidth: 1,
      borderEndWidth: 1,
      borderColor: design.border,
      backgroundColor: PAPER,
    },
    veil: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.background,
      opacity: 0.1,
    },
    shade: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: 20,
    },
    rows: {
      gap: 6,
      paddingTop: 26,
      paddingBottom: 14,
      paddingStart: 12,
      paddingEnd: 12,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    ink: {
      color: INK,
      fontFamily: monospace,
      fontSize: 13,
      lineHeight: 19,
      fontVariant: ['tabular-nums'],
    },
    name: {
      flexShrink: 1,
    },
    heading: {
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 2,
      textAlign: 'center',
      textTransform: 'uppercase',
    },
    note: {
      color: FADED_INK,
      fontSize: 11,
      textAlign: 'center',
    },
    total: {
      fontSize: 17,
      fontWeight: '700',
      lineHeight: 24,
    },
    rule: {
      marginTop: 4,
      marginBottom: 4,
      borderTopWidth: 1,
      borderStyle: 'dashed',
      borderColor: FADED_INK,
    },
    code: {
      alignItems: 'center',
      gap: 4,
      paddingTop: 6,
    },
    spoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      color: UNSEEN_INK,
    },
    under: {
      minHeight: design.controlHeight,
      marginTop: TORN_DROP + 10,
      justifyContent: 'center',
    },
    button: {
      height: design.controlHeight,
      justifyContent: 'center',
      paddingStart: design.buttonPaddingHorizontal,
      paddingEnd: design.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    buttonWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
