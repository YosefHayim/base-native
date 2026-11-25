import {
  SocialButton,
  type SocialPlatform,
  type SocialTone,
} from 'base-native/social-button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/social-button.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

const BRAND_TONE: SocialTone = 'brand'
const WIDE_SPAN: SampleSpan = 'full'
const LABELED = false
const ICON_ONLY = true

interface ToneSample {
  name: string
  api: string
  tone: SocialTone
  span: SampleSpan
  isIconOnly: boolean
}

interface SocialPlateProps {
  platform: SocialPlatform
  tone: SocialTone
  isIconOnly: boolean
}

function SocialPlate({ platform, tone, isIconOnly }: SocialPlateProps) {
  const isLabeled = isIconOnly == LABELED

  if (isLabeled) {
    return (
      <SocialButton
        entrance="none"
        label={readSocialLabel(platform)}
        platform={platform}
        tone={tone}
      />
    )
  }

  return <SocialButton entrance="none" platform={platform} tone={tone} />
}

interface TonePlatesProps {
  tone: SocialTone
  isIconOnly: boolean
}

function TonePlates({ tone, isIconOnly }: TonePlatesProps) {
  function showPlatform(platform: SocialPlatform) {
    return (
      <SocialPlate
        isIconOnly={isIconOnly}
        key={platform}
        platform={platform}
        tone={tone}
      />
    )
  }

  return <View style={looks.line}>{SOCIAL_PLATFORMS.map(showPlatform)}</View>
}

function showToneSample(sample: ToneSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span={sample.span}
    >
      <TonePlates isIconOnly={sample.isIconOnly} tone={sample.tone} />
    </SampleCase>
  )
}

export function SocialButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_SAMPLES.map(showToneSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  line: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
})

function readSocialLabel(platform: SocialPlatform): string {
  switch (platform) {
    case 'google':
      return copy.google

    case 'facebook':
      return copy.facebook

    case 'apple':
      return copy.apple

    case 'twitter':
      return copy.twitter

    case 'figma':
      return copy.figma

    case 'dribble':
      return copy.dribble

    case 'github':
      return copy.github

    case 'microsoft':
      return copy.microsoft

    case 'discord':
      return copy.discord

    case 'slack':
      return copy.slack

    case 'linkedin':
      return copy.linkedin

    case 'gitlab':
      return copy.gitlab

    case 'twitch':
      return copy.twitch

    case 'spotify':
      return copy.spotify

    case 'dropbox':
      return copy.dropbox

    case 'reddit':
      return copy.reddit

    case 'notion':
      return copy.notion

    case 'amazon':
      return copy.amazon

    case 'line':
      return copy.line

    case 'tiktok':
      return copy.tiktok

    case 'zoom':
      return copy.zoom
  }
}

const SOCIAL_PLATFORMS: readonly SocialPlatform[] = [
  'google',
  'facebook',
  'apple',
  'twitter',
  'figma',
  'dribble',
  'github',
  'microsoft',
  'discord',
  'slack',
  'linkedin',
  'gitlab',
  'twitch',
  'spotify',
  'dropbox',
  'reddit',
  'notion',
  'amazon',
  'line',
  'tiktok',
  'zoom',
]

const TONE_SAMPLES: readonly ToneSample[] = [
  {
    name: copy.brand,
    api: copy.brandApi,
    tone: BRAND_TONE,
    span: WIDE_SPAN,
    isIconOnly: LABELED,
  },
  {
    name: copy.color,
    api: copy.colorApi,
    tone: 'color',
    span: WIDE_SPAN,
    isIconOnly: LABELED,
  },
  {
    name: copy.gray,
    api: copy.grayApi,
    tone: 'gray',
    span: WIDE_SPAN,
    isIconOnly: LABELED,
  },
  {
    name: copy.iconOnly,
    api: copy.iconApi,
    tone: BRAND_TONE,
    span: 'half',
    isIconOnly: ICON_ONLY,
  },
]
