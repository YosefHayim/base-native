import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  listSocialPlatforms,
  SocialButton,
  type SocialButtonVariant,
  type SocialPlatform,
} from 'touchmade/social-button'
import copy from '@/copy/social-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
  type ExampleSpan,
} from '@/docs/component-page/example-case'

const BRAND_TONE: SocialButtonVariant = 'brand'
const WIDE_SPAN: ExampleSpan = 'full'
const LABELED = false
const ICON_ONLY = true

interface ToneExample {
  name: string
  api: string
  tone: SocialButtonVariant
  span: ExampleSpan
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

function showToneExample(example: ToneExample) {
  return (
    <ExampleCase
      key={example.name}
      api={example.api}
      name={example.name}
      span={example.span}
    >
      <TonePlates isIconOnly={example.isIconOnly} tone={example.tone} />
    </ExampleCase>
  )
}

function showWaitingExample(platform: SocialPlatform) {
  return (
    <ExampleCase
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
    </ExampleCase>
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

export function SocialButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_EXAMPLES.map(showToneExample)}
      </ExampleGroup>

      <ExampleGroup note={copy.waitingNote} title={copy.waitingTitle}>
        {WAITING_PLATFORMS.map(showWaitingExample)}
      </ExampleGroup>
    </ExampleBoard>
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

const TONE_EXAMPLES: readonly ToneExample[] = [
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
