import { type ReactNode, useId } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import en from '@/en.json'

import { readMetalColor } from './device-colors'

// The row of tabs and the row with the address.
const BAR_HEIGHT = 42
export const BROWSER_BARS_HEIGHT = BAR_HEIGHT * 2

interface BrowserDeviceProps {
  // Stands on the tab.
  title: string
  width: number
  height: number
  // Leads back through what the page shows. Null while there is no way back.
  onBack?: (() => void) | null
  children: ReactNode
}

// A window of a browser on a computer. Its bars are a drawing, except for the
// back button, and the page below them is real.
export function BrowserDevice({
  title,
  width,
  height,
  onBack = null,
  children,
}: BrowserDeviceProps) {
  let backColor = quietColor

  if (onBack != null) {
    backColor = signColor
  }

  return (
    <View style={[styles.window, { width, height }]} testID="device">
      <View aria-hidden style={styles.tabs}>
        <View style={styles.dots}>
          {windowDots.map(function showDot(dot) {
            return <WindowDot key={dot.name} color={dot.color} />
          })}
        </View>

        <View style={styles.tab}>
          <TabShape />
          <View style={styles.tabWords}>
            <TabSign />
            <Text numberOfLines={1} style={styles.tabTitle}>
              {title}
            </Text>
            <Icon color={signColor} height={11} name="close" width={11} />
          </View>
        </View>

        <View style={styles.newTab}>
          <Icon color={signColor} height={14} name="plus" width={14} />
        </View>
      </View>

      <View style={styles.tools}>
        <Pressable
          accessibilityLabel={en.stageBrowserBack}
          accessibilityRole="button"
          disabled={onBack == null}
          hitSlop={10}
          onPress={function goBack() {
            onBack?.()
          }}
        >
          <Icon color={backColor} height={16} name="arrow-left" width={16} />
        </Pressable>

        <View aria-hidden style={styles.drawnTools}>
          <Icon color={quietColor} height={16} name="arrow-right" width={16} />
          <Icon color={signColor} height={15} name="refresh" width={15} />

          <View style={styles.address}>
            <Icon color={signColor} height={12} name="lock" width={12} />
            <Text numberOfLines={1} style={styles.addressLetters}>
              {en.stageWebAddress}
            </Text>
          </View>

          <Icon color={signColor} height={16} name="share" width={16} />
        </View>
      </View>

      <View style={styles.page} testID="app-screen">
        {children}
      </View>
      <View style={styles.rim} />
    </View>
  )
}

const signColor = readMetalColor('windowSign')
const quietColor = readMetalColor('windowQuietSign')

const windowDots = [
  { name: 'close', color: '#ff5f57' },
  { name: 'smaller', color: '#febc2e' },
  { name: 'larger', color: '#2ac840' },
]

interface WindowDotProps {
  color: string
}

// A small ball in a hollow: lit from above and dark around its edge.
function WindowDot({ color }: WindowDotProps) {
  const paintId = useId()

  return (
    <Svg height={13} viewBox="0 0 26 26" width={13}>
      <Defs>
        <RadialGradient cx="0.5" cy="0.16" id={paintId} r="0.62">
          <Stop offset="0" stopColor="#ffffff" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="13" cy="13" fill={color} r="12" />
      <Circle cx="13" cy="13" fill={`url(#${paintId})`} r="12" />
      <Circle
        cx="13"
        cy="13"
        fill="none"
        r="11.500"
        stroke="#000000"
        strokeOpacity={0.16}
      />
    </Svg>
  )
}

const TAB_WIDTH = 216
const TAB_HEIGHT = 34
const FOOT = 10

// The open tab grows out of the bar below it.
function TabShape() {
  const end = TAB_WIDTH + FOOT
  const outline = [
    `M${-FOOT} ${TAB_HEIGHT}`,
    `Q0 ${TAB_HEIGHT} 0 ${TAB_HEIGHT - FOOT}`,
    'V10Q0 0 10 0',
    `H${TAB_WIDTH - 10}`,
    `Q${TAB_WIDTH} 0 ${TAB_WIDTH} 10`,
    `V${TAB_HEIGHT - FOOT}`,
    `Q${TAB_WIDTH} ${TAB_HEIGHT} ${end} ${TAB_HEIGHT}Z`,
  ].join('')

  return (
    <Svg
      height={TAB_HEIGHT}
      style={styles.tabShape}
      viewBox={`${-FOOT} 0 ${TAB_WIDTH + FOOT * 2} ${TAB_HEIGHT}`}
      width={TAB_WIDTH + FOOT * 2}
    >
      <Path d={outline} fill={readMetalColor('windowBar')} />
    </Svg>
  )
}

// The same drawing as public/tab-icon.svg, the sign of the website's own tab.
function TabSign() {
  return (
    <Svg height={15} testID="tab-sign" viewBox="0 0 16 16" width={15}>
      <Rect fill={SIGN_GROUND} height="16" rx="3.5" width="16" />
      <Path
        d="M5 2H6Q7.1 2 6.42 3A5 5 0 0 0 13 9.58Q14 9 14 10V11A3 3 0 0 1 11 14H5A3 3 0 0 1 2 11V5A3 3 0 0 1 5 2Z"
        fill={SIGN_MARK}
      />
      <Circle cx="11" cy="5" fill={SIGN_MARK} r="3" />
    </Svg>
  )
}

const SIGN_GROUND = '#2a41b4'
const SIGN_MARK = '#ffffff'

const windowShadow = [
  `0px 0px 0px 1px ${readMetalColor('windowEdge')}`,
  `0px 2px 4px ${readMetalColor('windowLine')}`,
  `0px 14px 28px -10px ${readMetalColor('nearShade')}`,
  `0px 44px 70px -24px ${readMetalColor('farShade')}`,
].join(', ')

// As on the other devices, the light falls from above: the upper edge is bright,
// it fades along the corners, and the lower edge is the darkest.
const rimLight = [
  `inset 0px 1px 0px ${readMetalColor('windowRim')}`,
  `inset 0px -1px 0px ${readMetalColor('windowFoot')}`,
  `inset 0px 0px 0px 1px ${readMetalColor('windowInside')}`,
].join(', ')

const styles = StyleSheet.create({
  window: {
    borderRadius: 13,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: windowShadow,
  },
  tabs: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    borderCurve: 'continuous',
    backgroundColor: readMetalColor('windowTop'),
  },
  dots: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingStart: 14,
    paddingEnd: 22,
  },
  tab: {
    width: TAB_WIDTH,
    height: TAB_HEIGHT,
  },
  tabWords: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  tabShape: {
    position: 'absolute',
    top: 0,
    left: -FOOT,
  },
  tabTitle: {
    minWidth: 0,
    flex: 1,
    color: design.foreground,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: -0.05,
  },
  newTab: {
    height: TAB_HEIGHT,
    justifyContent: 'center',
    paddingStart: 18,
  },
  tools: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: readMetalColor('windowLine'),
    backgroundColor: readMetalColor('windowBar'),
  },
  drawnTools: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  address: {
    height: 28,
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: readMetalColor('windowField'),
  },
  addressLetters: {
    minWidth: 0,
    flexShrink: 1,
    color: design.foreground,
    fontSize: 12.5,
    letterSpacing: -0.05,
  },
  page: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 13,
    borderCurve: 'continuous',
  },
  // The light from above on the upper edge of the window.
  rim: {
    ...StyleSheet.absoluteFill,
    borderRadius: 13,
    borderCurve: 'continuous',
    boxShadow: rimLight,
    pointerEvents: 'none',
  },
})
