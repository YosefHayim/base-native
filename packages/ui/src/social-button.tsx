import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const AMAZON_ORANGE = '#FF9900'
const AMAZON_VIEW_BOX = '0 0 16 16'
const DISCORD_BLUE = '#5865F2'
const DROPBOX_BLUE = '#0061FF'
const GITLAB_ORANGE = '#FC6D26'
const LINE_GREEN = '#06C755'
const LINKEDIN_BLUE = '#0A66C2'
const REDDIT_ORANGE = '#FF4500'
const SOCIAL_MARK_VIEW_BOX = '0 0 24 24'
const SPOTIFY_GREEN = '#1DB954'
const TWITCH_PURPLE = '#9146FF'
const ZOOM_BLUE = '#0B5CFF'

export type SocialPlatform =
  | 'google'
  | 'facebook'
  | 'apple'
  | 'twitter'
  | 'figma'
  | 'dribble'
  | 'github'
  | 'microsoft'
  | 'discord'
  | 'slack'
  | 'linkedin'
  | 'gitlab'
  | 'twitch'
  | 'spotify'
  | 'dropbox'
  | 'reddit'
  | 'notion'
  | 'amazon'
  | 'line'
  | 'tiktok'
  | 'zoom'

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
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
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
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={facebookPath} fill={ink} />
    </Svg>
  )
}

function AppleMark({ color }: MarkProps) {
  const socialIconSide = 20
  const ink = color ?? theme.foreground

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={applePath} fill={ink} />
    </Svg>
  )
}

function TwitterMark({ color }: MarkProps) {
  const socialIconSide = 20
  const ink = color ?? theme.foreground

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={twitterPath} fill={ink} fillRule="evenodd" />
    </Svg>
  )
}

function FigmaMark({ color }: MarkProps) {
  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={figmaGreenPath} fill={readPathColor(color, '#24CB71')} />
      <Path d={figmaPurplePath} fill={readPathColor(color, '#874FFF')} />
      <Path d={figmaRedPath} fill={readPathColor(color, '#FF3737')} />
      <Path d={figmaOrangePath} fill={readPathColor(color, '#FF7237')} />
      <Path d={figmaBluePath} fill={readPathColor(color, '#00B6FF')} />
    </Svg>
  )
}

function GithubMark({ color }: MarkProps) {
  const ink = color ?? theme.foreground

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={githubPath} fill={ink} />
    </Svg>
  )
}

function MicrosoftMark({ color }: MarkProps) {
  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d="M1 1h10v10H1z" fill={readPathColor(color, '#F25022')} />
      <Path d="M13 1h10v10H13z" fill={readPathColor(color, '#7FBA00')} />
      <Path d="M1 13h10v10H1z" fill={readPathColor(color, '#00A4EF')} />
      <Path d="M13 13h10v10H13z" fill={readPathColor(color, '#FFB900')} />
    </Svg>
  )
}

function DiscordMark({ color }: MarkProps) {
  const ink = color ?? DISCORD_BLUE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={discordPath} fill={ink} />
    </Svg>
  )
}

function SlackMark({ color }: MarkProps) {
  return (
    <Svg height={socialIconSide} viewBox="0 0 256 256" width={socialIconSide}>
      <Path d={slackRedPath} fill={readPathColor(color, '#E01E5A')} />
      <Path d={slackBluePath} fill={readPathColor(color, '#36C5F0')} />
      <Path d={slackGreenPath} fill={readPathColor(color, '#2EB67D')} />
      <Path d={slackYellowPath} fill={readPathColor(color, '#ECB22E')} />
    </Svg>
  )
}

function LinkedinMark({ color }: MarkProps) {
  const ink = color ?? LINKEDIN_BLUE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={linkedinPath} fill={ink} />
    </Svg>
  )
}

function GitlabMark({ color }: MarkProps) {
  const ink = color ?? GITLAB_ORANGE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={gitlabPath} fill={ink} />
    </Svg>
  )
}

function TwitchMark({ color }: MarkProps) {
  const ink = color ?? TWITCH_PURPLE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={twitchPath} fill={ink} />
    </Svg>
  )
}

function SpotifyMark({ color }: MarkProps) {
  const ink = color ?? SPOTIFY_GREEN

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={spotifyPath} fill={ink} />
    </Svg>
  )
}

function DropboxMark({ color }: MarkProps) {
  const ink = color ?? DROPBOX_BLUE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={dropboxPath} fill={ink} />
    </Svg>
  )
}

function RedditMark({ color }: MarkProps) {
  const ink = color ?? REDDIT_ORANGE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={redditPath} fill={ink} />
    </Svg>
  )
}

function NotionMark({ color }: MarkProps) {
  const ink = color ?? theme.foreground

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={notionPath} fill={ink} />
    </Svg>
  )
}

function AmazonMark({ color }: MarkProps) {
  const isColorful = color == null

  if (isColorful) {
    return (
      <Svg
        height={socialIconSide}
        viewBox={AMAZON_VIEW_BOX}
        width={socialIconSide}
      >
        <Path d={amazonWordPath} fill={theme.foreground} />
        <Path d={amazonSmilePath} fill={AMAZON_ORANGE} />
        <Path d={amazonArrowPath} fill={AMAZON_ORANGE} />
      </Svg>
    )
  }

  return (
    <Svg
      height={socialIconSide}
      viewBox={AMAZON_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={amazonWordPath} fill={color} />
      <Path d={amazonSmilePath} fill={color} />
      <Path d={amazonArrowPath} fill={color} />
    </Svg>
  )
}

function LineMark({ color }: MarkProps) {
  const ink = color ?? LINE_GREEN

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={linePath} fill={ink} />
    </Svg>
  )
}

function TikTokMark({ color }: MarkProps) {
  const isColorful = color == null

  if (isColorful) {
    return (
      <Svg
        height={socialIconSide}
        viewBox="-1.4 -1.4 26.8 26.8"
        width={socialIconSide}
      >
        <Path d={tiktokPath} fill="#25F4EE" transform="translate(-0.8 0.45)" />
        <Path d={tiktokPath} fill="#FE2C55" transform="translate(0.8 -0.45)" />
        <Path d={tiktokPath} fill="#010101" />
      </Svg>
    )
  }

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={tiktokPath} fill={color} />
    </Svg>
  )
}

function ZoomMark({ color }: MarkProps) {
  const ink = color ?? ZOOM_BLUE

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
      <Path d={zoomPath} fill={ink} />
    </Svg>
  )
}

function DribbleMark({ color }: MarkProps) {
  const socialIconSide = 20
  const isColorful = color == null

  if (isColorful) {
    return (
      <Svg
        height={socialIconSide}
        viewBox={SOCIAL_MARK_VIEW_BOX}
        width={socialIconSide}
      >
        <Path d={dribbleCirclePath} fill="#EA4C89" />
        <Path d={dribbleMarkPath} fill="#C32361" fillRule="evenodd" />
      </Svg>
    )
  }

  return (
    <Svg
      height={socialIconSide}
      viewBox={SOCIAL_MARK_VIEW_BOX}
      width={socialIconSide}
    >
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

    case 'github':
      return <GithubMark color={color} />

    case 'microsoft':
      return <MicrosoftMark color={color} />

    case 'discord':
      return <DiscordMark color={color} />

    case 'slack':
      return <SlackMark color={color} />

    case 'linkedin':
      return <LinkedinMark color={color} />

    case 'gitlab':
      return <GitlabMark color={color} />

    case 'twitch':
      return <TwitchMark color={color} />

    case 'spotify':
      return <SpotifyMark color={color} />

    case 'dropbox':
      return <DropboxMark color={color} />

    case 'reddit':
      return <RedditMark color={color} />

    case 'notion':
      return <NotionMark color={color} />

    case 'amazon':
      return <AmazonMark color={color} />

    case 'line':
      return <LineMark color={color} />

    case 'tiktok':
      return <TikTokMark color={color} />

    case 'zoom':
      return <ZoomMark color={color} />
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

    case 'github':
      return false

    case 'microsoft':
      return true

    case 'discord':
      return true

    case 'slack':
      return true

    case 'linkedin':
      return true

    case 'gitlab':
      return true

    case 'twitch':
      return true

    case 'spotify':
      return true

    case 'dropbox':
      return true

    case 'reddit':
      return true

    case 'notion':
      return false

    case 'amazon':
      return true

    case 'line':
      return true

    case 'tiktok':
      return true

    case 'zoom':
      return true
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

    case 'github':
      return theme.foreground

    case 'microsoft':
      return theme.foreground

    case 'discord':
      return DISCORD_BLUE

    case 'slack':
      return theme.foreground

    case 'linkedin':
      return LINKEDIN_BLUE

    case 'gitlab':
      return GITLAB_ORANGE

    case 'twitch':
      return TWITCH_PURPLE

    case 'spotify':
      return SPOTIFY_GREEN

    case 'dropbox':
      return DROPBOX_BLUE

    case 'reddit':
      return REDDIT_ORANGE

    case 'notion':
      return theme.foreground

    case 'amazon':
      return theme.foreground

    case 'line':
      return LINE_GREEN

    case 'tiktok':
      return theme.foreground

    case 'zoom':
      return ZOOM_BLUE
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

    case 'github':
      return theme.foreground

    case 'microsoft':
      return theme.foreground

    case 'discord':
      return DISCORD_BLUE

    case 'slack':
      return theme.foreground

    case 'linkedin':
      return LINKEDIN_BLUE

    case 'gitlab':
      return GITLAB_ORANGE

    case 'twitch':
      return TWITCH_PURPLE

    case 'spotify':
      return SPOTIFY_GREEN

    case 'dropbox':
      return DROPBOX_BLUE

    case 'reddit':
      return REDDIT_ORANGE

    case 'notion':
      return theme.foreground

    case 'amazon':
      return theme.foreground

    case 'line':
      return LINE_GREEN

    case 'tiktok':
      return theme.foreground

    case 'zoom':
      return ZOOM_BLUE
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

const githubPath =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'

const discordPath =
  'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z'

const slackRedPath =
  'M53.841 161.32c0 14.832-11.987 26.82-26.819 26.82S.203 176.152.203 161.32c0-14.831 11.987-26.818 26.82-26.818H53.84zm13.41 0c0-14.831 11.987-26.818 26.819-26.818s26.819 11.987 26.819 26.819v67.047c0 14.832-11.987 26.82-26.82 26.82c-14.83 0-26.818-11.988-26.818-26.82z'

const slackBluePath =
  'M94.07 53.638c-14.832 0-26.82-11.987-26.82-26.819S79.239 0 94.07 0s26.819 11.987 26.819 26.819v26.82zm0 13.613c14.832 0 26.819 11.987 26.819 26.819s-11.987 26.819-26.82 26.819H26.82C11.987 120.889 0 108.902 0 94.069c0-14.83 11.987-26.818 26.819-26.818z'

const slackGreenPath =
  'M201.55 94.07c0-14.832 11.987-26.82 26.818-26.82s26.82 11.988 26.82 26.82s-11.988 26.819-26.82 26.819H201.55zm-13.41 0c0 14.832-11.988 26.819-26.82 26.819c-14.831 0-26.818-11.987-26.818-26.82V26.82C134.502 11.987 146.489 0 161.32 0s26.819 11.987 26.819 26.819z'

const slackYellowPath =
  'M161.32 201.55c14.832 0 26.82 11.987 26.82 26.818s-11.988 26.82-26.82 26.82c-14.831 0-26.818-11.988-26.818-26.82V201.55zm0-13.41c-14.831 0-26.818-11.988-26.818-26.82c0-14.831 11.987-26.818 26.819-26.818h67.25c14.832 0 26.82 11.987 26.82 26.819s-11.988 26.819-26.82 26.819z'

const linkedinPath =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'

const gitlabPath =
  'm23.6004 9.5927-.0337-.0862L20.3.9814a.851.851 0 0 0-.3362-.405.8748.8748 0 0 0-.9997.0539.8748.8748 0 0 0-.29.4399l-2.2055 6.748H7.5375l-2.2057-6.748a.8573.8573 0 0 0-.29-.4412.8748.8748 0 0 0-.9997-.0537.8585.8585 0 0 0-.3362.4049L.4332 9.5015l-.0325.0862a6.0657 6.0657 0 0 0 2.0119 7.0105l.0113.0087.03.0213 4.976 3.7264 2.462 1.8633 1.4995 1.1321a1.0085 1.0085 0 0 0 1.2197 0l1.4995-1.1321 2.4619-1.8633 5.006-3.7489.0125-.01a6.0682 6.0682 0 0 0 2.0094-7.003z'

const twitchPath =
  'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z'

const spotifyPath =
  'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z'

const dropboxPath =
  'M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z'

const redditPath =
  'M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z'

const notionPath =
  'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z'

const amazonWordPath =
  'M10.813 11.968c.157.083.36.074.5-.05l.005.005a90 90 0 0 1 1.623-1.405c.173-.143.143-.372.006-.563l-.125-.17c-.345-.465-.673-.906-.673-1.791v-3.3l.001-.335c.008-1.265.014-2.421-.933-3.305C10.404.274 9.06 0 8.03 0C6.017 0 3.77.75 3.296 3.24c-.047.264.143.404.316.443l2.054.22c.19-.009.33-.196.366-.387c.176-.857.896-1.271 1.703-1.271c.435 0 .929.16 1.188.55c.264.39.26.91.257 1.376v.432q-.3.033-.621.065c-1.113.114-2.397.246-3.36.67C3.873 5.91 2.94 7.08 2.94 8.798c0 2.2 1.387 3.298 3.168 3.298c1.506 0 2.328-.354 3.489-1.54l.167.246c.274.405.456.675 1.047 1.166ZM6.03 8.431C6.03 6.627 7.647 6.3 9.177 6.3v.57c.001.776.002 1.434-.396 2.133c-.336.595-.87.961-1.465.961c-.812 0-1.286-.619-1.286-1.533'

const amazonSmilePath =
  'M.435 12.174c2.629 1.603 6.698 4.084 13.183.997c.28-.116.475.078.199.431C13.538 13.96 11.312 16 7.57 16C3.832 16 .968 13.446.094 12.386c-.24-.275.036-.4.199-.299z'

const amazonArrowPath =
  'M13.828 11.943c.567-.07 1.468-.027 1.645.204c.135.176-.004.966-.233 1.533c-.23.563-.572.961-.762 1.115s-.333.094-.23-.137c.105-.23.684-1.663.455-1.963c-.213-.278-1.177-.177-1.625-.13l-.09.009q-.142.013-.233.024c-.193.021-.245.027-.274-.032c-.074-.209.779-.556 1.347-.623'

const linePath =
  'M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314'

const tiktokPath =
  'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'

const zoomPath =
  'M1.984 7.506v6.74c.006 1.524 1.361 2.75 3.014 2.745h10.693c.303 0 .549-.225.549-.498v-6.74c-.008-1.523-1.363-2.75-3.014-2.744H2.531c-.302 0-.547.224-.547.497m14.936 2.63l4.416-2.963c.383-.292.68-.219.68.309v9.036c0 .601-.363.528-.68.309L16.92 13.87z'
