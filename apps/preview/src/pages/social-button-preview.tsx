import { design } from 'base-native/design'
import {
  listSocialPlatforms,
  SocialButton,
  type SocialButtonVariant,
  type SocialPlatform,
} from 'base-native/social-button'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/social-button.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

const BRAND_TONE: SocialButtonVariant = 'brand'
const WIDE_SPAN: SampleSpan = 'full'
const LABELED = false
const ICON_ONLY = true

interface ToneSample {
  name: string
  api: string
  tone: SocialButtonVariant
  span: SampleSpan
  isIconOnly: boolean
}

interface SocialPlateProps {
  platform: SocialPlatform
  tone: SocialButtonVariant
  isIconOnly: boolean
}

function SocialPlate({ platform, tone, isIconOnly }: SocialPlateProps) {
  const isLabeled = isIconOnly == LABELED

  if (isLabeled) {
    return (
      <SocialButton
        entrance="none"
        label={copy[platform]}
        platform={platform}
        variant={tone}
      />
    )
  }

  return <SocialButton entrance="none" platform={platform} variant={tone} />
}

interface TonePlatesProps {
  tone: SocialButtonVariant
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

  return (
    <View style={looks.line}>{listSocialPlatforms().map(showPlatform)}</View>
  )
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

function showWaitingSample(platform: SocialPlatform) {
  return (
    <SampleCase
      api={`platform="${platform}"\nstatus="loading"`}
      key={platform}
      name={copy[platform]}
      span="half"
    >
      <SocialButton
        entrance="none"
        label={copy[platform]}
        platform={platform}
        status="loading"
        style={looks.waiting}
      />
    </SampleCase>
  )
}

const WAITING_PLATFORMS: readonly SocialPlatform[] = [
  'google',
  'apple',
  'github',
  'spotify',
  'microsoft',
  'discord',
  'figma',
  'slack',
  'twitter',
  'linkedin',
]

export function SocialButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_SAMPLES.map(showToneSample)}
      </SampleGroup>

      <SampleGroup note={copy.waitingNote} title={copy.waitingTitle}>
        {WAITING_PLATFORMS.map(showWaitingSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  waiting: {
    width: '100%',
    maxWidth: 280,
  },
  line: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: design.actionGap,
  },
})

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
