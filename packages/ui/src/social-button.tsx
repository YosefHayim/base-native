import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type SocialPlatform =
  | 'google'
  | 'facebook'
  | 'apple'
  | 'twitter'
  | 'figma'
  | 'dribble'

export type SocialTone = 'brand' | 'color' | 'gray'
export type SocialButtonSize = 'm' | 'l'

interface MarkProps {
  color: string | null
}

interface SocialMarkProps {
  color: string | null
  platform: SocialPlatform
}

interface SocialButtonProps {
  platform: SocialPlatform
  label?: string
  tone?: SocialTone
  size?: SocialButtonSize
  isDisabled?: boolean
  onPress?: () => void
  entrance?: EntrancePreset
}

function GoogleMark({ color }: MarkProps) {
  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={googleBluePath} fill={readPathColor(color, '#4285F4')} />
      <Path d={googleGreenPath} fill={readPathColor(color, '#34A853')} />
      <Path d={googleYellowPath} fill={readPathColor(color, '#FBBC04')} />
      <Path d={googleRedPath} fill={readPathColor(color, '#EA4335')} />
    </Svg>
  )
}

function FacebookMark({ color }: MarkProps) {
  const socialIconSide = 20
  const ink = color ?? '#1877F2'

  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={facebookPath} fill={ink} />
    </Svg>
  )
}

function AppleMark({ color }: MarkProps) {
  const socialIconSide = 20
  const ink = color ?? theme.foreground

  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={applePath} fill={ink} />
    </Svg>
  )
}

function TwitterMark({ color }: MarkProps) {
  const socialIconSide = 20
  const ink = color ?? theme.foreground

  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={twitterPath} fill={ink} fillRule="evenodd" />
    </Svg>
  )
}

function FigmaMark({ color }: MarkProps) {
  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={figmaGreenPath} fill={readPathColor(color, '#24CB71')} />
      <Path d={figmaPurplePath} fill={readPathColor(color, '#874FFF')} />
      <Path d={figmaRedPath} fill={readPathColor(color, '#FF3737')} />
      <Path d={figmaOrangePath} fill={readPathColor(color, '#FF7237')} />
      <Path d={figmaBluePath} fill={readPathColor(color, '#00B6FF')} />
    </Svg>
  )
}

function DribbleMark({ color }: MarkProps) {
  const socialIconSide = 20
  const isColorful = color == null

  if (isColorful) {
    return (
      <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
        <Path d={dribbleCirclePath} fill="#EA4C89" />
        <Path d={dribbleMarkPath} fill="#C32361" fillRule="evenodd" />
      </Svg>
    )
  }

  return (
    <Svg height={socialIconSide} viewBox="0 0 24 24" width={socialIconSide}>
      <Path d={dribbleMarkPath} fill={color} fillRule="evenodd" />
    </Svg>
  )
}

function SocialMark({ color, platform }: SocialMarkProps): ReactNode {
  switch (platform) {
    case 'google':
      return <GoogleMark color={color} />

    case 'facebook':
      return <FacebookMark color={color} />

    case 'apple':
      return <AppleMark color={color} />

    case 'twitter':
      return <TwitterMark color={color} />

    case 'figma':
      return <FigmaMark color={color} />

    case 'dribble':
      return <DribbleMark color={color} />
  }
}

function SocialLabel({
  color,
  label,
}: {
  color: string
  label: string | null
}) {
  const isMissing = label == null

  if (isMissing) {
    return null
  }

  return <Text style={[looks.words, { color }]}>{label}</Text>
}

export function SocialButton({
  isDisabled = false,
  label,
  onPress,
  platform,
  size = 'l',
  tone = 'brand',
  entrance = 'rise',
}: SocialButtonProps) {
  const side = readControlSide(size)
  const shownLabel = label ?? null
  const isIconOnly = shownLabel == null
  const plateColor = readPlateColor(platform, tone)
  const wordsColor = readWordsColor(platform, tone)
  const borderColor = readBorderColor(platform, tone)
  const markColor = readMarkColor(platform, tone)
  const plateLook = {
    backgroundColor: plateColor,
    borderColor,
    height: side,
    opacity: readPlateOpacity(isDisabled),
    paddingHorizontal: readHorizontalPadding(isIconOnly),
  }
  const sizedLook = isIconOnly ? { ...plateLook, width: side } : plateLook

  function handlePress() {
    const isMissing = onPress == null

    if (isMissing) {
      return
    }

    onPress()
  }

  const buttonLook = [looks.plate, sizedLook]
  const squareSize = { height: side, width: side }
  const lineSize = { height: side }
  const isSquare = isIconOnly
  const entranceSize = isSquare ? squareSize : lineSize

  return (
    <Entrance preset={entrance} style={entranceSize}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        style={buttonLook}
        onPress={handlePress}
      >
        <SocialMark color={markColor} platform={platform} />
        <SocialLabel color={wordsColor} label={shownLabel} />
      </Pressable>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
    borderWidth: 1,
    borderRadius: theme.radiusMedium,
  },
  words: {
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})

function readControlSide(size: SocialButtonSize): number {
  switch (size) {
    case 'm':
      return theme.controlHeight

    case 'l':
      return theme.controlHeightLarge
  }
}

function readIsColorPlatform(platform: SocialPlatform): boolean {
  switch (platform) {
    case 'google':
      return true

    case 'figma':
      return true

    case 'facebook':
      return true

    case 'dribble':
      return true

    case 'apple':
      return false

    case 'twitter':
      return false
  }
}

function readIsColorful(platform: SocialPlatform, tone: SocialTone): boolean {
  switch (tone) {
    case 'gray':
      return false

    case 'brand':
      return platform == 'google'

    case 'color':
      return readIsColorPlatform(platform)
  }
}

function readColorInk(platform: SocialPlatform): string {
  switch (platform) {
    case 'facebook':
      return '#1877F2'

    case 'dribble':
      return '#EA4C89'

    case 'apple':
      return theme.foreground

    case 'twitter':
      return theme.foreground

    case 'google':
      return theme.foreground

    case 'figma':
      return theme.foreground
  }
}

function readInk(platform: SocialPlatform, tone: SocialTone): string {
  switch (tone) {
    case 'gray':
      return theme.mutedForeground

    case 'brand':
      return theme.primaryForeground

    case 'color':
      return readColorInk(platform)
  }
}

function readMarkColor(
  platform: SocialPlatform,
  tone: SocialTone,
): string | null {
  const isColorful = readIsColorful(platform, tone)

  if (isColorful) {
    return null
  }

  return readInk(platform, tone)
}

function readBrandPlate(platform: SocialPlatform): string {
  switch (platform) {
    case 'facebook':
      return '#1877F2'

    case 'dribble':
      return '#EA4C89'

    case 'google':
      return theme.secondary

    case 'apple':
      return theme.foreground

    case 'twitter':
      return theme.foreground

    case 'figma':
      return theme.foreground
  }
}

function readPlateColor(platform: SocialPlatform, tone: SocialTone): string {
  switch (tone) {
    case 'brand':
      return readBrandPlate(platform)

    case 'color':
      return theme.background

    case 'gray':
      return theme.background
  }
}

function readWordsColor(platform: SocialPlatform, tone: SocialTone): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.foreground
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.foreground
  }

  return theme.primaryForeground
}

function readPlateOpacity(isDisabled: boolean): number {
  if (isDisabled) {
    return theme.disabledOpacity
  }

  const fullOpacity = 1

  return fullOpacity
}

function readHorizontalPadding(isIconOnly: boolean): number {
  if (isIconOnly) {
    const noPadding = 0

    return noPadding
  }

  return theme.fieldPaddingHorizontal
}

function readBorderColor(platform: SocialPlatform, tone: SocialTone): string {
  const isBrand = tone == 'brand'

  if (isBrand == false) {
    return theme.border
  }

  const isGoogle = platform == 'google'

  if (isGoogle) {
    return theme.border
  }

  return readBrandPlate(platform)
}

function readPathColor(color: string | null, colorful: string): string {
  const isColorful = color == null

  if (isColorful) {
    return colorful
  }

  return color
}

const socialIconSide = 20

const googleBluePath =
  'M23.766 12.2764C23.766 11.4607 23.6999 10.6406 23.5588 9.83807H12.24V14.4591H18.7217C18.4528 15.9494 17.5885 17.2678 16.323 18.1056V21.1039H20.19C22.4608 19.0139 23.766 15.9274 23.766 12.2764Z'

const googleGreenPath =
  'M12.24 24.0008C15.4764 24.0008 18.2058 22.9382 20.1944 21.1039L16.3274 18.1055C15.2516 18.8375 13.8626 19.252 12.2444 19.252C9.11376 19.252 6.45934 17.1399 5.50693 14.3003H1.51648V17.3912C3.55359 21.4434 7.70278 24.0008 12.24 24.0008Z'

const googleYellowPath =
  'M5.50253 14.3003C4.99987 12.8099 4.99987 11.1961 5.50253 9.70575V6.61481H1.51649C-0.18551 10.0056 -0.18551 14.0004 1.51649 17.3912L5.50253 14.3003Z'

const googleRedPath =
  'M12.24 4.74966C13.9508 4.7232 15.6043 5.36697 16.8433 6.54867L20.2694 3.12262C18.1 1.0855 15.2207 -0.034466 12.24 0.000808666C7.70277 0.000808666 3.55359 2.55822 1.51648 6.61481L5.50252 9.70575C6.45052 6.86173 9.10935 4.74966 12.24 4.74966Z'

const facebookPath =
  'M24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 17.9895 4.3882 22.954 10.125 23.8542V15.4688H7.07812V12H10.125V9.35625C10.125 6.34875 11.9166 4.6875 14.6576 4.6875C15.9701 4.6875 17.3438 4.92188 17.3438 4.92188V7.875H15.8306C14.34 7.875 13.875 8.80008 13.875 9.75V12H17.2031L16.6711 15.4688H13.875V23.8542C19.6118 22.954 24 17.9895 24 12Z'

const applePath =
  'M20.8426 17.1449C20.5099 17.9135 20.1161 18.6211 19.6598 19.2715C19.0379 20.1583 18.5286 20.7721 18.1362 21.113C17.5278 21.6724 16.876 21.959 16.178 21.9753C15.6769 21.9753 15.0726 21.8327 14.3691 21.5434C13.6634 21.2555 13.0148 21.113 12.4218 21.113C11.7998 21.113 11.1328 21.2555 10.4193 21.5434C9.70475 21.8327 9.1291 21.9834 8.68898 21.9984C8.01963 22.0269 7.35246 21.7322 6.6865 21.113C6.26145 20.7422 5.7298 20.1067 5.09291 19.2063C4.40957 18.2449 3.84778 17.13 3.40766 15.8589C2.9363 14.486 2.70001 13.1565 2.70001 11.8694C2.70001 10.3951 3.01859 9.12345 3.65671 8.05784C4.15821 7.20191 4.82539 6.52672 5.66041 6.03105C6.49543 5.53539 7.39768 5.2828 8.36931 5.26664C8.90096 5.26664 9.59815 5.43109 10.4645 5.75429C11.3285 6.07858 11.8832 6.24303 12.1264 6.24303C12.3083 6.24303 12.9245 6.05074 13.9692 5.66738C14.9571 5.31186 15.7909 5.16466 16.474 5.22264C18.3249 5.37202 19.7155 6.10167 20.6403 7.41619C18.9849 8.4192 18.1661 9.82403 18.1824 11.6262C18.1973 13.03 18.7065 14.1981 19.7074 15.1256C20.1609 15.5561 20.6675 15.8888 21.231 16.1251C21.1088 16.4795 20.9798 16.819 20.8426 17.1449ZM16.5976 0.440369C16.5976 1.54062 16.1956 2.56792 15.3944 3.51878C14.4275 4.64917 13.258 5.30236 11.9898 5.19929C11.9737 5.06729 11.9643 4.92837 11.9643 4.78239C11.9643 3.72615 12.4241 2.59576 13.2407 1.67152C13.6483 1.20356 14.1668 0.814453 14.7955 0.504058C15.4229 0.198295 16.0164 0.0292007 16.5745 0.000244141C16.5908 0.147331 16.5976 0.294426 16.5976 0.440355V0.440369Z'

const twitterPath =
  'M15.9455 23L10.396 15.0901L3.44886 23H0.509766L9.09209 13.2311L0.509766 1H8.05571L13.286 8.45502L19.8393 1H22.7784L14.5943 10.3165L23.4914 23H15.9455ZM19.2185 20.77H17.2398L4.71811 3.23H6.6971L11.7121 10.2532L12.5793 11.4719L19.2185 20.77Z'

const figmaGreenPath =
  'M8.00006 24.0001C10.2081 24.0001 12.0001 22.208 12.0001 20V16H8.00006C5.79205 16 4 17.792 4 20C4 22.208 5.79205 24.0001 8.00006 24.0001Z'

const figmaPurplePath =
  'M4 12C4 9.79203 5.79205 8 8.00006 8H12.0001V16H8.00006C5.79205 16.0001 4 14.208 4 12Z'

const figmaRedPath =
  'M4 4.00003C4 1.79203 5.79205 0 8.00006 0H12.0001V7.99997H8.00006C5.79205 7.99997 4 6.20803 4 4.00003Z'

const figmaOrangePath =
  'M12 0H16.0001C18.2081 0 20.0001 1.79203 20.0001 4.00003C20.0001 6.20803 18.2081 7.99997 16.0001 7.99997H12V0Z'

const figmaBluePath =
  'M20.0001 12C20.0001 14.208 18.2081 16.0001 16.0001 16.0001C13.792 16.0001 12 14.208 12 12C12 9.79203 13.792 8 16.0001 8C18.2081 8 20.0001 9.79203 20.0001 12Z'

const dribbleCirclePath =
  'M12 23.625C18.4203 23.625 23.625 18.4203 23.625 12C23.625 5.57969 18.4203 0.375 12 0.375C5.57969 0.375 0.375 5.57969 0.375 12C0.375 18.4203 5.57969 23.625 12 23.625Z'

const dribbleMarkPath =
  'M12 0C5.37527 0 0 5.37527 0 12C0 18.6248 5.37527 24 12 24C18.6117 24 24 18.6248 24 12C24 5.37527 18.6117 0 12 0ZM19.9262 5.53145C21.3579 7.27549 22.217 9.50107 22.243 11.9089C21.9046 11.8439 18.5206 11.154 15.1106 11.5835C15.0325 11.4143 14.9675 11.2321 14.8894 11.0499C14.6811 10.5554 14.4469 10.0477 14.2126 9.56618C17.9869 8.0304 19.705 5.81779 19.9262 5.53145ZM12 1.77007C14.603 1.77007 16.9848 2.74621 18.7939 4.34707C18.6117 4.60738 17.0629 6.67679 13.4186 8.04338C11.7397 4.95878 9.87855 2.43384 9.5922 2.04338C10.3601 1.86117 11.1671 1.77007 12 1.77007ZM7.63995 2.73319C7.91325 3.09761 9.73538 5.63558 11.4404 8.65508C6.65076 9.9306 2.42083 9.90458 1.96529 9.90458C2.62907 6.72885 4.77657 4.08676 7.63995 2.73319ZM1.74404 12.0131C1.74404 11.9089 1.74404 11.8048 1.74404 11.7007C2.18655 11.7136 7.15835 11.7787 12.2733 10.243C12.5727 10.8156 12.846 11.4013 13.1063 11.9869C12.9761 12.026 12.8329 12.0651 12.7028 12.1041C7.41865 13.8091 4.60738 18.4685 4.3731 18.859C2.7462 17.0499 1.74404 14.6421 1.74404 12.0131ZM12 22.256C9.6312 22.256 7.44469 21.449 5.71367 20.0954C5.89588 19.718 7.97827 15.7094 13.757 13.692C13.783 13.679 13.7961 13.679 13.8221 13.666C15.2668 17.4013 15.8525 20.5379 16.0087 21.436C14.7722 21.9696 13.4186 22.256 12 22.256ZM17.7136 20.4989C17.6096 19.8742 17.0629 16.8807 15.7223 13.1974C18.9371 12.6898 21.7484 13.5228 22.0998 13.6399C21.6573 16.4902 20.0173 18.9501 17.7136 20.4989Z'
