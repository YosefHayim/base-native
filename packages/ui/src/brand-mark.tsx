import { type ComponentProps, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'

import { useDesign } from './design-provider'
import { useTimeScale } from './use-reduced-motion'

interface BrandWordProps {
  label: string
  style?: StyleProp<ViewStyle>
}

interface PressedLetterProps {
  // 1 while the fingertip presses the o, 0 while it is lifted.
  press: Animated.Value
}

// The o of the word, which gives way under a fingertip.
export function BrandMark() {
  const [press] = useState(createPress)

  return (
    <Svg height={MARK_SIZE} viewBox="-56 -624 636 636" width={MARK_SIZE}>
      <PressedLetter press={press} />
    </Svg>
  )
}

export function BrandWord({ label, style }: BrandWordProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const [press] = useState(createPress)

  function movePress(toValue: number) {
    Animated.timing(press, {
      toValue,
      duration: PRESS_MILLISECONDS * timeScale,
      useNativeDriver: false,
    }).start()
  }

  function lift() {
    // Without motion the mark stays as it is.
    if (timeScale > 0) {
      movePress(0)
    }
  }

  function pressAgain() {
    movePress(1)
  }

  return (
    <View
      accessibilityLabel={label}
      accessible
      role="img"
      style={style}
      onPointerEnter={lift}
      onPointerLeave={pressAgain}
      onTouchEnd={pressAgain}
      onTouchStart={lift}
    >
      <Svg
        height={WORD_HEIGHT}
        style={looks.word}
        viewBox="16 -700 5145 712"
        width={(WORD_HEIGHT * 5145) / 712}
      >
        <Path d={LETTERS} fill={design.foreground} />
        <G x={415}>
          <PressedLetter press={press} />
        </G>
      </Svg>
    </View>
  )
}

function PressedLetter({ press }: PressedLetterProps) {
  const design = useDesign()

  const ring = press.interpolate({
    inputRange: [0, 1],
    outputRange: [ROUND_RING, PRESSED_RING],
  })
  const fingertipY = press.interpolate({
    inputRange: [0, 1],
    outputRange: [-628, -538],
  })

  return (
    <>
      <AnimatedPath
        d={ring}
        fill="none"
        stroke={design.foreground}
        strokeWidth={104}
      />
      <AnimatedCircle
        cx={262}
        cy={fingertipY}
        fill={design.foreground}
        r={86}
      />
    </>
  )
}

function createPress() {
  return new Animated.Value(1)
}

const looks = StyleSheet.create({
  // The lifted fingertip rises above the letters.
  word: {
    overflow: 'visible',
  },
})

interface NativeSetting {
  collapsable?: boolean
}

// Animated adds a setting for phones, and a browser warns about it on a shape.
function MovingPath({
  collapsable: _onlyForPhones,
  ...path
}: ComponentProps<typeof Path> & NativeSetting) {
  return <Path {...path} />
}

function MovingCircle({
  collapsable: _onlyForPhones,
  ...circle
}: ComponentProps<typeof Circle> & NativeSetting) {
  return <Circle {...circle} />
}

const AnimatedPath = Animated.createAnimatedComponent(MovingPath)
const AnimatedCircle = Animated.createAnimatedComponent(MovingCircle)

const MARK_SIZE = 24
const WORD_HEIGHT = 18
const PRESS_MILLISECONDS = 260

// Both rings have the same points, so one turns into the other.
const PRESSED_RING =
  'M262 -344C273 -344 284 -349 300 -353C316 -358 338 -363 362 -361C391 -357 421 -341 441 -315C465 -283 472 -238 463 -196C454 -155 430 -117 397 -89C360 -58 311 -40 262 -40C213 -40 164 -58 127 -89C94 -117 70 -155 61 -196C52 -238 59 -283 83 -315C103 -341 133 -357 162 -361C186 -363 208 -358 224 -353C240 -349 251 -344 262 -344Z'

const ROUND_RING =
  'M262 -460C286 -460 311 -456 334 -447C359 -438 383 -424 403 -406C428 -383 448 -354 459 -322C474 -282 476 -237 465 -196C454 -154 430 -117 397 -89C360 -58 311 -40 262 -40C213 -40 164 -58 127 -89C94 -117 70 -154 59 -196C48 -237 50 -282 65 -322C76 -354 96 -383 121 -406C141 -424 165 -438 190 -447C213 -456 238 -460 262 -460Z'

const LETTERS =
  'M261 12Q182 12 140 -28Q99 -67 99 -141V-404H16V-500H99V-656H210V-500H345V-404H210V-162Q210 -127 227 -109Q243 -91 275 -91Q285 -91 297 -95Q309 -99 324 -110L365 -25Q339 -7 313 3Q287 12 261 12ZM1223 12Q1165 12 1122 -12Q1080 -36 1057 -87Q1034 -138 1034 -218V-500H1145V-244Q1145 -185 1159 -152Q1173 -119 1198 -106Q1223 -93 1254 -93Q1311 -92 1342 -130Q1373 -168 1373 -239V-500H1485V0H1380L1375 -71Q1350 -31 1312 -10Q1273 12 1223 12ZM1842 12Q1766 12 1707 -22Q1647 -55 1614 -114Q1581 -173 1581 -250Q1581 -327 1614 -386Q1647 -445 1706 -478Q1764 -512 1840 -512Q1915 -512 1974 -476Q2034 -441 2063 -375L1960 -335Q1943 -368 1910 -388Q1877 -408 1836 -408Q1794 -408 1762 -388Q1731 -367 1712 -332Q1694 -296 1694 -250Q1694 -204 1713 -168Q1731 -133 1764 -113Q1796 -92 1838 -92Q1879 -92 1912 -114Q1945 -135 1962 -172L2066 -132Q2037 -64 1977 -26Q1917 12 1842 12ZM2153 0V-700H2265V-432Q2290 -471 2328 -492Q2366 -512 2414 -512Q2474 -512 2516 -488Q2559 -464 2582 -414Q2605 -363 2604 -282V0H2493V-256Q2493 -316 2479 -348Q2465 -381 2440 -394Q2416 -407 2384 -407Q2327 -408 2296 -370Q2265 -332 2265 -261V0ZM2717 0V-500H2822L2827 -433Q2851 -472 2886 -492Q2922 -512 2968 -512Q3029 -512 3070 -485Q3112 -458 3131 -403Q3153 -456 3193 -484Q3233 -512 3288 -512Q3374 -512 3421 -456Q3468 -401 3468 -286V0H3356V-256Q3356 -316 3343 -348Q3330 -381 3309 -394Q3287 -407 3257 -407Q3205 -408 3177 -370Q3148 -332 3148 -261V0H3037V-256Q3037 -316 3024 -348Q3011 -381 2989 -394Q2967 -407 2938 -407Q2886 -408 2857 -370Q2829 -332 2829 -261V0ZM3742 12Q3653 12 3603 -28Q3554 -68 3554 -141Q3554 -219 3606 -260Q3658 -301 3753 -301H3879Q3873 -356 3848 -385Q3823 -414 3774 -414Q3739 -414 3711 -399Q3684 -384 3665 -352L3567 -388Q3583 -421 3610 -449Q3637 -478 3677 -495Q3718 -512 3774 -512Q3848 -512 3896 -484Q3945 -455 3969 -402Q3993 -349 3992 -274L3990 0H3886L3883 -61Q3863 -26 3828 -7Q3792 12 3742 12ZM3757 -82Q3793 -82 3822 -99Q3850 -115 3866 -143Q3882 -171 3882 -205V-215H3788Q3721 -215 3694 -196Q3667 -178 3667 -144Q3667 -115 3691 -99Q3714 -82 3757 -82ZM4304 12Q4235 12 4185 -20Q4134 -53 4106 -112Q4078 -171 4078 -250Q4078 -330 4106 -388Q4134 -447 4185 -480Q4235 -512 4304 -512Q4355 -512 4395 -489Q4436 -467 4461 -426V-700H4573V0H4467L4463 -76Q4437 -34 4397 -11Q4356 12 4304 12ZM4331 -90Q4368 -90 4397 -110Q4426 -129 4443 -164Q4460 -198 4461 -243V-257Q4460 -302 4443 -336Q4426 -371 4397 -390Q4368 -409 4330 -409Q4290 -409 4259 -389Q4228 -369 4210 -333Q4193 -297 4193 -250Q4193 -203 4211 -167Q4229 -131 4260 -111Q4291 -90 4331 -90ZM4920 12Q4846 12 4790 -22Q4733 -55 4701 -114Q4669 -173 4669 -250Q4669 -327 4701 -386Q4734 -445 4792 -478Q4849 -512 4923 -512Q4991 -512 5044 -478Q5098 -443 5130 -378Q5161 -313 5161 -223H4784Q4789 -160 4831 -124Q4872 -88 4930 -88Q4975 -88 5006 -109Q5036 -129 5052 -162L5151 -120Q5131 -80 5098 -50Q5065 -20 5021 -4Q4976 12 4920 12ZM4791 -309H5040Q5037 -345 5019 -368Q5001 -392 4975 -404Q4949 -416 4920 -416Q4893 -416 4864 -404Q4835 -393 4815 -369Q4795 -345 4791 -309Z'
