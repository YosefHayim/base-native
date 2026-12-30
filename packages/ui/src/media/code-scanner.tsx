import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckIcon } from '../icons/single/check-glyph'
import { CloseIcon } from '../icons/single/close-glyph'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  drawBrackets,
  drawOutline,
  findMiddle,
  type ScannedCode,
} from './code-scanner-corners'
import {
  type CodeScannerProps,
  type CodeScannerStatus,
  pickFrame,
  TorchSwitch,
  TypeCodeButton,
  useBreath,
  useCodeScanner,
  useMovingFrame,
} from './code-scanner-parts'

export type { ScannedCode } from './code-scanner-corners'
export type { CodeScannerStatus } from './code-scanner-parts'
export type { CodeScannerWords } from './code-scanner-words'

export function CodeScanner(settings: CodeScannerProps) {
  const { children, onTorchChange, onTypePress, style, entrance } = settings
  const scanner = useCodeScanner(settings)
  const styles = useStyles(createStyles)
  const { words, status, size } = scanner

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        aria-label={words.scannerName}
        onLayout={scanner.rememberSize}
        role="group"
        style={styles.view}
      >
        <View style={styles.camera}>{children}</View>

        {size != null && (
          <FrameOverCamera
            code={scanner.codeInSight}
            size={size}
            status={status}
          />
        )}

        <View pointerEvents="box-none" style={styles.bottom}>
          <Message key={status} status={status} words={scanner.message} />

          {(onTorchChange != null || onTypePress != null) && (
            <View pointerEvents="box-none" style={styles.tools}>
              {onTorchChange != null && (
                <TorchButton
                  isOn={scanner.isTorchOn}
                  label={words.light}
                  onPress={scanner.switchTorch}
                />
              )}

              {onTypePress != null && (
                <TypeCodeButton
                  onPress={onTypePress}
                  pressedStyle={styles.toolPressed}
                  style={[styles.tool, styles.typeTool]}
                >
                  <Text numberOfLines={1} style={styles.toolWords}>
                    {words.typeCode}
                  </Text>
                </TypeCodeButton>
              )}
            </View>
          )}
        </View>
      </View>
    </Entrance>
  )
}

interface FrameOverCameraProps {
  size: { width: number; height: number }
  code: ScannedCode | null
  status: CodeScannerStatus
}

// The dark around the code, the brackets at its corners and the answer in it.
function FrameOverCamera({ size, code, status }: FrameOverCameraProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const target = pickFrame({ size, code, status }, ARM_SHARES)
  const frame = useMovingFrame(target)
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
    <View aria-hidden={true} pointerEvents="none" style={styles.camera}>
      <Svg height={height} style={styles.drawing} width={width}>
        <Path
          d={`M0 0H${width}V${height}H0Z${outline}`}
          fill={design.viewerBackground}
          fillOpacity={SHADE_OPACITY}
          fillRule="evenodd"
        />
      </Svg>

      <Animated.View style={[styles.drawing, { opacity: glow }]}>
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
        <View style={[styles.badgePlace, badgePlace]}>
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
  const styles = useStyles(createStyles)

  if (status == 'invalid') {
    return (
      <Entrance preset="pop" style={[styles.badge, styles.invalidBadge]}>
        <CloseIcon
          color={design.destructiveForeground}
          strokeWidth={2.5}
          width={BADGE_MARK_SIDE}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset="pop" style={styles.badge}>
      <CheckIcon
        color={design.primaryForeground}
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
  const styles = useStyles(createStyles)

  return (
    <Entrance
      preset="rise"
      style={[
        styles.message,
        status == 'found' && styles.foundMessage,
        status == 'invalid' && styles.invalidMessage,
      ]}
    >
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={2}
        style={[
          styles.messageWords,
          status == 'found' && styles.foundWords,
          status == 'invalid' && styles.invalidWords,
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
  const styles = useStyles(createStyles)

  let ink = design.viewerInk

  if (isOn) {
    ink = design.viewerBackground
  }

  return (
    <TorchSwitch
      isOn={isOn}
      label={label}
      onPress={onPress}
      onStyle={styles.torchOn}
      pressedStyle={styles.toolPressed}
      style={[styles.tool, styles.torch]}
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
    </TorchSwitch>
  )
}

const LINE_WIDTH = 3.5
const SHADE_OPACITY = 0.46
const BADGE_SIDE = 60
const BADGE_MARK_SIDE = 32
const TOOL_SIDE = 44
const ARM_SHARES = { open: 0.2, touching: 0.3, closed: 0.5 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
