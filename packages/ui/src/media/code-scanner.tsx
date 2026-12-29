import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  drawBrackets,
  drawOutline,
  findMiddle,
  makeRoomAround,
  placeRestingFrame,
  readCodeCorners,
  type ScannedCode,
  type ScannerFrame,
  stepFrame,
} from './code-scanner-corners'

export type { ScannedCode } from './code-scanner-corners'

export type CodeScannerStatus = 'searching' | 'found' | 'invalid'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    codeScanner: CodeScannerWords
  }
}

interface CodeScannerWords {
  scannerName: string
  searching: string
  found: string
  invalid: string
  light: string
  typeCode: string
}

const englishWords = {
  searching: 'Point the camera at a code',
  found: 'Found',
  invalid: 'This code is not valid here',
  typeCode: 'Type the code',
  // Only heard, with a screen reader.
  scannerName: 'Code scanner',
  light: 'Light',
}

interface CodeScannerProps {
  // The camera of the app. It fills the scanner.
  children?: ReactNode
  code?: ScannedCode | null
  status?: CodeScannerStatus
  label?: string
  searchingLabel?: string
  foundLabel?: string
  invalidLabel?: string
  torch?: boolean
  defaultTorch?: boolean
  onTorchChange?: (torch: boolean) => void
  torchLabel?: string
  onTypePress?: () => void
  typeLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ViewSize {
  width: number
  height: number
}

export function CodeScanner({
  children,
  code = null,
  status = 'searching',
  label,
  searchingLabel,
  foundLabel,
  invalidLabel,
  torch,
  defaultTorch = false,
  onTorchChange,
  torchLabel,
  onTypePress,
  typeLabel,
  style,
  entrance,
}: CodeScannerProps) {
  const looks = useLooks(describeLooks)
  const [size, setSize] = useState<ViewSize | null>(null)
  const [storedTorch, setStoredTorch] = useState(defaultTorch)
  const codeInSight = useCodeInSight(code, status)

  const isTorchOn = torch ?? storedTorch
  const words = useWords('codeScanner', englishWords, {
    scannerName: label,
    searching: searchingLabel,
    found: foundLabel,
    invalid: invalidLabel,
    light: torchLabel,
    typeCode: typeLabel,
  })
  const messages = {
    searching: words.searching,
    found: words.found,
    invalid: words.invalid,
  }

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  function switchTorch() {
    setStoredTorch(isTorchOn == false)
    onTorchChange?.(isTorchOn == false)
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        aria-label={words.scannerName}
        onLayout={rememberSize}
        role="group"
        style={looks.view}
      >
        <View style={looks.camera}>{children}</View>

        {size != null && (
          <FrameOverCamera code={codeInSight} size={size} status={status} />
        )}

        <View pointerEvents="box-none" style={looks.bottom}>
          <Message key={status} status={status} words={messages[status]} />

          {(onTorchChange != null || onTypePress != null) && (
            <View pointerEvents="box-none" style={looks.tools}>
              {onTorchChange != null && (
                <TorchButton
                  isOn={isTorchOn}
                  label={words.light}
                  onPress={switchTorch}
                />
              )}

              {onTypePress != null && (
                <Pressable
                  accessibilityRole="button"
                  onPress={onTypePress}
                  style={pickTypeLook}
                >
                  <Text numberOfLines={1} style={looks.toolWords}>
                    {words.typeCode}
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    </Entrance>
  )

  function pickTypeLook({ pressed }: PressState) {
    return [looks.tool, looks.typeTool, pressed && looks.toolPressed]
  }
}

interface PressState {
  pressed: boolean
}

// A camera tells when it sees a code, but not when the code has gone. Without
// news for a moment, the frame goes home and searches again.
function useCodeInSight(
  code: ScannedCode | null,
  status: CodeScannerStatus,
): ScannedCode | null {
  const [lostCode, setLostCode] = useState<ScannedCode | null>(null)

  useEffect(
    function loseOldCode() {
      if (code == null || status != 'searching') {
        return
      }

      const timer = setTimeout(setLostCode, LOST_MILLISECONDS, code)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [code, status],
  )

  if (status == 'searching' && code == lostCode) {
    return null
  }

  return code
}

interface FrameOverCameraProps {
  size: ViewSize
  code: ScannedCode | null
  status: CodeScannerStatus
}

function FrameOverCamera({ size, code, status }: FrameOverCameraProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const frame = useMovingFrame(pickFrame({ size, code, status }))
  const glow = useBreath(status == 'searching' && code == null)

  const { width, height } = size
  const outline = drawOutline(frame.corners)
  const brackets = drawBrackets(frame)
  const middle = findMiddle(frame.corners)
  const badgePlace = {
    // A camera counts from the left in every language.
    left: middle.x - BADGE_SIDE / 2,
    top: middle.y - BADGE_SIDE / 2,
  }

  let ink = design.viewerInk

  if (status == 'invalid') {
    ink = design.destructive
  }

  return (
    <View aria-hidden={true} pointerEvents="none" style={looks.camera}>
      <Svg height={height} style={looks.drawing} width={width}>
        <Path
          d={`M0 0H${width}V${height}H0Z${outline}`}
          fill={design.viewerBackground}
          fillOpacity={SHADE_OPACITY}
          fillRule="evenodd"
        />
      </Svg>

      <Animated.View style={[looks.drawing, { opacity: glow }]}>
        <Svg fill="none" height={height} width={width}>
          <Path
            d={brackets}
            stroke={design.viewerBackground}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.28}
            strokeWidth={LINE_WIDTH + 4}
          />
          <Path
            d={brackets}
            stroke={ink}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={LINE_WIDTH}
          />
        </Svg>
      </Animated.View>

      {status != 'searching' && (
        <View style={[looks.badgePlace, badgePlace]}>
          <Badge key={status} status={status} />
        </View>
      )}
    </View>
  )
}

interface BadgeProps {
  status: 'found' | 'invalid'
}

function Badge({ status }: BadgeProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  if (status == 'invalid') {
    return (
      <Entrance preset="pop" style={[looks.badge, looks.invalidBadge]}>
        <Icon
          color={design.destructiveForeground}
          name="close"
          strokeWidth={2.5}
          width={BADGE_MARK_SIDE}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset="pop" style={looks.badge}>
      <Icon
        color={design.primaryForeground}
        name="check"
        strokeWidth={2.5}
        width={BADGE_MARK_SIDE}
      />
    </Entrance>
  )
}

interface MessageProps {
  status: CodeScannerStatus
  words: string
}

function Message({ status, words }: MessageProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance
      preset="rise"
      style={[
        looks.message,
        status == 'found' && looks.foundMessage,
        status == 'invalid' && looks.invalidMessage,
      ]}
    >
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={2}
        style={[
          looks.messageWords,
          status == 'found' && looks.foundWords,
          status == 'invalid' && looks.invalidWords,
        ]}
      >
        {words}
      </Text>
    </Entrance>
  )
}

interface TorchButtonProps {
  isOn: boolean
  label: string
  onPress: () => void
}

function TorchButton({ isOn, label, onPress }: TorchButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  let ink = design.viewerInk

  if (isOn) {
    ink = design.viewerBackground
  }

  function pickLook({ pressed }: PressState) {
    return [
      looks.tool,
      looks.torch,
      pressed && looks.toolPressed,
      isOn && looks.torchOn,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn }}
      aria-checked={isOn}
      onPress={onPress}
      style={pickLook}
    >
      <Svg fill="none" height={26} viewBox="0 0 24 24" width={26}>
        <Path
          d="M8 9h8v2.2c0 .9-.4 1.5-.9 2.1-.4.5-.6 1-.6 1.7v5a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 9.500 20v-5c0-.7-.2-1.200-.6-1.700C8.400 12.700 8 12.100 8 11.200zM12 15v1.500"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
        />
        {isOn && (
          <Path
            d="M12 5.500V2.500M7.500 5.800 5.800 3.700M16.500 5.800l1.700-2.100"
            stroke={ink}
            strokeLinecap="round"
            strokeWidth={1.75}
          />
        )}
      </Svg>
    </Pressable>
  )
}

const LINE_WIDTH = 3.5
const SHADE_OPACITY = 0.46
const BADGE_SIDE = 60
const BADGE_MARK_SIDE = 32
const TOOL_SIDE = 44
const LOST_MILLISECONDS = 900
const BREATH_MILLISECONDS = 1500
const OPEN_ARM = 0.2
const TOUCHING_ARM = 0.3
const CLOSED_ARM = 0.5

function pickFrame({ size, code, status }: FrameOverCameraProps): ScannerFrame {
  let armShare = OPEN_ARM

  if (code != null) {
    armShare = TOUCHING_ARM
  }

  if (status == 'found') {
    armShare = CLOSED_ARM
  }

  if (code == null) {
    return { corners: placeRestingFrame(size), armShare }
  }

  const corners = readCodeCorners(code)

  if (corners == null) {
    return { corners: placeRestingFrame(size), armShare }
  }

  return { corners: makeRoomAround(corners), armShare }
}

function useMovingFrame(target: ScannerFrame): ScannerFrame {
  const isMotionReduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const onScreen = useRef(target)

  // The app hands over a new object with every picture of the camera.
  const targetPlace = JSON.stringify(target)

  const takeStep = useEffectEvent(function takeStep(milliseconds: number) {
    const nextFrame = stepFrame({
      shown: onScreen.current,
      target,
      milliseconds,
    })

    onScreen.current = nextFrame
    setShown(nextFrame)

    return nextFrame != target
  })

  useEffect(
    function followTarget() {
      if (targetPlace == '') {
        return
      }

      let lastMoment: number | null = null
      let animationFrame = requestAnimationFrame(moveOn)

      function moveOn(moment: number) {
        const milliseconds = moment - (lastMoment ?? moment - FIRST_STEP)
        const isStillMoving = takeStep(milliseconds)

        lastMoment = moment

        if (isStillMoving) {
          animationFrame = requestAnimationFrame(moveOn)
        }
      }

      return function stopFollowing() {
        cancelAnimationFrame(animationFrame)
      }
    },
    [targetPlace],
  )

  if (isMotionReduced) {
    return target
  }

  return shown
}

const FIRST_STEP = 16

function useBreath(isBreathing: boolean): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [glow] = useState(function createGlow() {
    return new Animated.Value(1)
  })

  useEffect(
    function breathe() {
      if (isBreathing == false || isMotionReduced) {
        const wake = Animated.timing(glow, {
          toValue: 1,
          duration: 120 * timeScale,
          useNativeDriver: canUseNativeDriver(),
        })

        wake.start()
        return
      }

      const breath = {
        duration: BREATH_MILLISECONDS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: canUseNativeDriver(),
      }

      const breathing = Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { ...breath, toValue: 0.55 }),
          Animated.timing(glow, { ...breath, toValue: 1 }),
        ]),
      )

      breathing.start()

      return function stopBreathing() {
        breathing.stop()
      }
    },
    [glow, isBreathing, isMotionReduced, timeScale],
  )

  return glow
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      aspectRatio: 3 / 4,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    view: {
      flex: 1,
    },
    camera: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    badgePlace: {
      position: 'absolute',
      width: BADGE_SIDE,
      height: BADGE_SIDE,
    },
    badge: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BADGE_SIDE / 2,
      backgroundColor: design.primary,
      boxShadow: design.panelShadow,
    },
    invalidBadge: {
      backgroundColor: design.destructive,
    },
    bottom: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      gap: 14,
      padding: 14,
    },
    message: {
      maxWidth: '100%',
      alignSelf: 'center',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: design.viewerControl,
    },
    foundMessage: {
      backgroundColor: design.primary,
    },
    invalidMessage: {
      backgroundColor: design.destructive,
    },
    messageWords: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
      textAlign: 'center',
    },
    foundWords: {
      color: design.primaryForeground,
      fontWeight: '600',
    },
    invalidWords: {
      color: design.destructiveForeground,
      fontWeight: '600',
    },
    tools: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    tool: {
      outlineColor: design.viewerInk,
      height: TOOL_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOOL_SIDE / 2,
      backgroundColor: design.viewerControl,
    },
    toolPressed: {
      backgroundColor: design.viewerControlPressed,
    },
    toolWords: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    typeTool: {
      flexShrink: 1,
      marginStart: 'auto',
      paddingHorizontal: 18,
    },
    torch: {
      width: TOOL_SIDE,
    },
    torchOn: {
      backgroundColor: design.viewerInk,
    },
  })

  return looks
}

prepareLooks(describeLooks)
