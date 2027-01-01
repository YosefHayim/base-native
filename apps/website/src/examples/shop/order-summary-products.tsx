import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'
import type { OrderLine } from 'touchmade/order-summary'

import copy from '@/copy/order-summary.json'

// Drawn pots from an invented workshop, so the page needs no photos.
const pictures: Readonly<Record<string, ReactNode>> = {
  mug: <MugPicture />,
  bowl: <BowlPicture />,
  vase: <VasePicture />,
}

export const potteryLines: readonly OrderLine[] = addPictures(copy.lines)
export const germanPotteryLines: readonly OrderLine[] = addPictures(
  copy.germanLines,
)

function addPictures(lines: readonly OrderLine[]): readonly OrderLine[] {
  return lines.map(function addPicture(line) {
    return { ...line, media: pictures[line.id] }
  })
}

interface PotGlazeProps {
  id: string
  light: string
  dark: string
}

function PotGlaze({ id, light, dark }: PotGlazeProps) {
  return (
    <Defs>
      <LinearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <Stop offset="0" stopColor={light} />
        <Stop offset="0.35" stopColor={light} />
        <Stop offset="1" stopColor={dark} />
      </LinearGradient>
    </Defs>
  )
}

function MugPicture() {
  return (
    <View aria-hidden style={styles.plate}>
      <Svg height={SIDE} viewBox="0 0 48 48" width={SIDE}>
        <Rect fill="#e6dccb" height="48" width="48" />
        <PotGlaze dark="#c9b99c" id="pot-mug" light="#f3ead9" />
        <Ellipse cx="23" cy="38" fill="#00000018" rx="14" ry="2.5" />
        <Path
          d="M32 19 C41 17 41 31 31 30"
          fill="none"
          stroke="#cdbd9f"
          strokeWidth="3"
        />
        <Path
          d="M12.5 13 H32.5 V32 C32.5 36 30 38 26.5 38 H18.5 C15 38 12.5 36 12.5 32 Z"
          fill="url(#pot-mug)"
        />
        <Ellipse cx="22.5" cy="13" fill="#6f5b43" rx="10" ry="2.6" />
        <Circle cx="17" cy="21" fill="#8a7353" r="0.7" />
        <Circle cx="24" cy="25" fill="#8a7353" r="0.8" />
        <Circle cx="19" cy="31" fill="#8a7353" r="0.6" />
        <Circle cx="28" cy="20" fill="#8a7353" r="0.6" />
        <Circle cx="27.5" cy="32" fill="#8a7353" r="0.7" />
      </Svg>
    </View>
  )
}

function BowlPicture() {
  return (
    <View aria-hidden style={styles.plate}>
      <Svg height={SIDE} viewBox="0 0 48 48" width={SIDE}>
        <Rect fill="#f1ddd3" height="48" width="48" />
        <PotGlaze dark="#8f3f27" id="pot-bowl" light="#cf6c4a" />
        <Ellipse cx="24" cy="36.5" fill="#00000018" rx="13" ry="2.4" />
        <Path
          d="M8 19 C8 30 15 35 19 35 V37 H29 V35 C33 35 40 30 40 19 Z"
          fill="url(#pot-bowl)"
        />
        <Ellipse cx="24" cy="19" fill="#e3957a" rx="16" ry="4.2" />
        <Ellipse cx="24" cy="19.8" fill="#9a462d" rx="13.6" ry="3" />
      </Svg>
    </View>
  )
}

function VasePicture() {
  return (
    <View aria-hidden style={styles.plate}>
      <Svg height={SIDE} viewBox="0 0 48 48" width={SIDE}>
        <Rect fill="#dbe3e9" height="48" width="48" />
        <PotGlaze dark="#4d6071" id="pot-vase" light="#9db1c1" />
        <Path
          d="M24 15 C23 10 25 7 27 4"
          fill="none"
          stroke="#7c8a63"
          strokeLinecap="round"
          strokeWidth="1.2"
        />
        <Ellipse cx="28" cy="5" fill="#93a276" rx="3" ry="1.6" />
        <Ellipse cx="22.6" cy="9.4" fill="#93a276" rx="2.6" ry="1.4" />
        <Ellipse cx="24" cy="41" fill="#00000018" rx="10" ry="2.2" />
        <Path
          d="M21 15 H27 V20 C27 23 34 25 34 32.5 C34 38 30 41 24 41 C18 41 14 38 14 32.5 C14 25 21 23 21 20 Z"
          fill="url(#pot-vase)"
        />
        <Ellipse cx="24" cy="15" fill="#33424f" rx="3" ry="1" />
      </Svg>
    </View>
  )
}

const SIDE = 48

const styles = StyleSheet.create({
  plate: {
    width: SIDE,
    height: SIDE,
    overflow: 'hidden',
    borderRadius: 10,
    borderCurve: 'continuous',
  },
})
