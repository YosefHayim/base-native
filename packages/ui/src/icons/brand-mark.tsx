import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { MovingCircle, MovingPath } from '../motion/moving-drawing'

interface BrandWordProps {
  label: string
  style?: StyleProp<ViewStyle>
}

interface PressedKeyProps {
  // 1 while the fingertip presses the key, 0 while it is lifted.
  press: Animated.Value
}

// A key whose corner gives way under a fingertip.
export function BrandMark() {
  const press = useAnimatedValue(1)

  return (
    <Svg
      aria-hidden={true}
      height={MARK_SIZE}
      viewBox="2 2 96 96"
      width={MARK_SIZE}
    >
      <PressedKey press={press} />
    </Svg>
  )
}

export function BrandWord({ label, style }: BrandWordProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const press = useAnimatedValue(1)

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
        aria-hidden={true}
        height={WORD_HEIGHT}
        style={styles.word}
        viewBox="-924 -700 6085 712"
        width={(WORD_HEIGHT * 6085) / 712}
      >
        <G scale={KEY_SCALE} x={-990.7} y={-766.7}>
          <PressedKey press={press} />
        </G>
        <Path d={LETTERS} fill={design.foreground} />
        <Path
          d={LETTER_O}
          fill="none"
          stroke={design.foreground}
          strokeWidth={104}
        />
      </Svg>
    </View>
  )
}

function PressedKey({ press }: PressedKeyProps) {
  const design = useDesign()

  const key = press.interpolate({
    inputRange: [0, 1],
    outputRange: [WHOLE_KEY, PRESSED_KEY],
  })
  const fingertipX = press.interpolate({
    inputRange: [0, 1],
    outputRange: [88, 69],
  })
  const fingertipY = press.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 31],
  })

  // The line around the key rounds the two ends of the dent.
  return (
    <>
      <MovingPath
        d={key}
        fill={design.foreground}
        stroke={design.foreground}
        strokeLinejoin="round"
        strokeWidth={12}
      />
      <MovingCircle
        cx={fingertipX}
        cy={fingertipY}
        fill={design.foreground}
        r={23}
      />
    </>
  )
}

const styles = StyleSheet.create({
  // The lifted fingertip rises above the letters.
  word: {
    overflow: 'visible',
  },
})

const MARK_SIZE = 24
const WORD_HEIGHT = 18
const PRESS_MILLISECONDS = 260

// Makes the key as tall as the h of the word.
const KEY_SCALE = 8.333

// Both keys have the same points, so one turns into the other.
const PRESSED_KEY =
  'M28 14H36.1C28.7 28.3 31.4 45.8 42.8 57.2C54.2 68.6 71.7 71.3 86 63.9V72C86 79.7 79.7 86 72 86H28C20.3 86 14 79.7 14 72V28C14 20.3 20.3 14 28 14Z'

const WHOLE_KEY =
  'M28 14H72C75.7 14 79.3 15.5 81.9 18.1C84.5 20.7 86 24.3 86 28V72C86 79.7 79.7 86 72 86H28C20.3 86 14 79.7 14 72V28C14 20.3 20.3 14 28 14Z'

const LETTER_O =
  'M677 -460C701 -460 726 -456 749 -447C774 -438 798 -424 818 -406C843 -383 863 -354 874 -322C889 -282 891 -237 880 -196C869 -154 845 -117 812 -89C775 -58 726 -40 677 -40C628 -40 579 -58 542 -89C509 -117 485 -154 474 -196C463 -237 465 -282 480 -322C491 -354 511 -383 536 -406C556 -424 580 -438 605 -447C628 -456 653 -460 677 -460Z'

const LETTERS =
  'M261 12Q182 12 140 -28Q99 -67 99 -141V-404H16V-500H99V-656H210V-500H345V-404H210V-162Q210 -127 227 -109Q243 -91 275 -91Q285 -91 297 -95Q309 -99 324 -110L365 -25Q339 -7 313 3Q287 12 261 12ZM1223 12Q1165 12 1122 -12Q1080 -36 1057 -87Q1034 -138 1034 -218V-500H1145V-244Q1145 -185 1159 -152Q1173 -119 1198 -106Q1223 -93 1254 -93Q1311 -92 1342 -130Q1373 -168 1373 -239V-500H1485V0H1380L1375 -71Q1350 -31 1312 -10Q1273 12 1223 12ZM1842 12Q1766 12 1707 -22Q1647 -55 1614 -114Q1581 -173 1581 -250Q1581 -327 1614 -386Q1647 -445 1706 -478Q1764 -512 1840 -512Q1915 -512 1974 -476Q2034 -441 2063 -375L1960 -335Q1943 -368 1910 -388Q1877 -408 1836 -408Q1794 -408 1762 -388Q1731 -367 1712 -332Q1694 -296 1694 -250Q1694 -204 1713 -168Q1731 -133 1764 -113Q1796 -92 1838 -92Q1879 -92 1912 -114Q1945 -135 1962 -172L2066 -132Q2037 -64 1977 -26Q1917 12 1842 12ZM2153 0V-700H2265V-432Q2290 -471 2328 -492Q2366 -512 2414 -512Q2474 -512 2516 -488Q2559 -464 2582 -414Q2605 -363 2604 -282V0H2493V-256Q2493 -316 2479 -348Q2465 -381 2440 -394Q2416 -407 2384 -407Q2327 -408 2296 -370Q2265 -332 2265 -261V0ZM2717 0V-500H2822L2827 -433Q2851 -472 2886 -492Q2922 -512 2968 -512Q3029 -512 3070 -485Q3112 -458 3131 -403Q3153 -456 3193 -484Q3233 -512 3288 -512Q3374 -512 3421 -456Q3468 -401 3468 -286V0H3356V-256Q3356 -316 3343 -348Q3330 -381 3309 -394Q3287 -407 3257 -407Q3205 -408 3177 -370Q3148 -332 3148 -261V0H3037V-256Q3037 -316 3024 -348Q3011 -381 2989 -394Q2967 -407 2938 -407Q2886 -408 2857 -370Q2829 -332 2829 -261V0ZM3742 12Q3653 12 3603 -28Q3554 -68 3554 -141Q3554 -219 3606 -260Q3658 -301 3753 -301H3879Q3873 -356 3848 -385Q3823 -414 3774 -414Q3739 -414 3711 -399Q3684 -384 3665 -352L3567 -388Q3583 -421 3610 -449Q3637 -478 3677 -495Q3718 -512 3774 -512Q3848 -512 3896 -484Q3945 -455 3969 -402Q3993 -349 3992 -274L3990 0H3886L3883 -61Q3863 -26 3828 -7Q3792 12 3742 12ZM3757 -82Q3793 -82 3822 -99Q3850 -115 3866 -143Q3882 -171 3882 -205V-215H3788Q3721 -215 3694 -196Q3667 -178 3667 -144Q3667 -115 3691 -99Q3714 -82 3757 -82ZM4304 12Q4235 12 4185 -20Q4134 -53 4106 -112Q4078 -171 4078 -250Q4078 -330 4106 -388Q4134 -447 4185 -480Q4235 -512 4304 -512Q4355 -512 4395 -489Q4436 -467 4461 -426V-700H4573V0H4467L4463 -76Q4437 -34 4397 -11Q4356 12 4304 12ZM4331 -90Q4368 -90 4397 -110Q4426 -129 4443 -164Q4460 -198 4461 -243V-257Q4460 -302 4443 -336Q4426 -371 4397 -390Q4368 -409 4330 -409Q4290 -409 4259 -389Q4228 -369 4210 -333Q4193 -297 4193 -250Q4193 -203 4211 -167Q4229 -131 4260 -111Q4291 -90 4331 -90ZM4920 12Q4846 12 4790 -22Q4733 -55 4701 -114Q4669 -173 4669 -250Q4669 -327 4701 -386Q4734 -445 4792 -478Q4849 -512 4923 -512Q4991 -512 5044 -478Q5098 -443 5130 -378Q5161 -313 5161 -223H4784Q4789 -160 4831 -124Q4872 -88 4930 -88Q4975 -88 5006 -109Q5036 -129 5052 -162L5151 -120Q5131 -80 5098 -50Q5065 -20 5021 -4Q4976 12 4920 12ZM4791 -309H5040Q5037 -345 5019 -368Q5001 -392 4975 -404Q4949 -416 4920 -416Q4893 -416 4864 -404Q4835 -393 4815 -369Q4795 -345 4791 -309Z'
