import {
  type BannerCountdownPart,
  MarketingBanner,
  type MarketingBannerContent,
  type MarketingBannerProps,
  type MarketingBannerVariant,
  type MarketingBannerWidth,
} from 'base-native/marketing-banners'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marketing-banners.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface WidthSample {
  api: string
  name: string
  note: string
  width: MarketingBannerWidth
}

interface ThemeSample {
  api: string
  name: string
  theme: MarketingBannerVariant
}

interface ContentSample {
  api: string
  content: MarketingBannerContent
  name: string
}

const WIDTH_SAMPLES: readonly WidthSample[] = [
  {
    api: copy.standardApi,
    name: copy.standardName,
    note: copy.standardNote,
    width: 'standard',
  },
  {
    api: copy.fullWidthApi,
    name: copy.fullWidthName,
    note: copy.fullWidthNote,
    width: 'fullWidth',
  },
]

const THEME_SAMPLES: readonly ThemeSample[] = [
  { api: copy.defaultApi, name: copy.defaultThemeName, theme: 'default' },
  { api: copy.brandApi, name: copy.brandThemeName, theme: 'brand' },
]

const CONTENT_SAMPLES: readonly ContentSample[] = [
  { api: copy.textFieldApi, content: 'textField', name: copy.textFieldName },
  {
    api: copy.singleActionApi,
    content: 'singleAction',
    name: copy.singleActionName,
  },
  {
    api: copy.dualActionApi,
    content: 'dualAction',
    name: copy.dualActionName,
  },
  { api: copy.slimApi, content: 'slim', name: copy.slimName },
  { api: copy.countdownApi, content: 'countdown', name: copy.countdownName },
]

const countdownParts = [
  { id: 'days', unit: copy.daysUnit, value: copy.daysValue },
  { id: 'hours', unit: copy.hoursUnit, value: copy.hoursValue },
  { id: 'minutes', unit: copy.minutesUnit, value: copy.minutesValue },
  { id: 'seconds', unit: copy.secondsUnit, value: copy.secondsValue },
] satisfies readonly BannerCountdownPart[]

function createBanner(
  width: MarketingBannerWidth,
  theme: MarketingBannerVariant,
  content: MarketingBannerContent,
): MarketingBannerProps {
  const base = {
    entrance: 'none' as const,
    eyebrow: copy.eyebrow,
    description: copy.supporting,
    variant: theme,
    title: copy.headline,
    width,
  }

  switch (content) {
    case 'textField':
      return {
        ...base,
        content,
        confirmation: copy.confirmation,
        fieldLabel: copy.fieldLabel,
        placeholder: copy.placeholder,
        submitLabel: copy.submitLabel,
      }

    case 'singleAction':
      return { ...base, content, primaryLabel: copy.primaryLabel }

    case 'dualAction':
      return {
        ...base,
        content,
        primaryLabel: copy.primaryLabel,
        secondaryLabel: copy.secondaryLabel,
      }

    case 'slim':
      return { ...base, content, actionLabel: copy.slimAction }

    case 'countdown':
      return {
        ...base,
        content,
        actionLabel: copy.countdownAction,
        countdownLabel: copy.countdownLabel,
        parts: countdownParts,
      }
  }
}

function showBannerSample(
  widthSample: WidthSample,
  themeSample: ThemeSample,
  contentSample: ContentSample,
) {
  const caseName = contentSample.name + copy.caseSeparator + themeSample.name
  const caseApi = [contentSample.api, themeSample.api, widthSample.api].join(
    '\n',
  )
  const banner = createBanner(
    widthSample.width,
    themeSample.theme,
    contentSample.content,
  )

  return (
    <SampleCase
      api={caseApi}
      key={caseName + widthSample.name}
      name={caseName}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingBanner {...banner} />
      </View>
    </SampleCase>
  )
}

function showWidthGroup(widthSample: WidthSample) {
  const cases = CONTENT_SAMPLES.map(function showContent(contentSample) {
    return THEME_SAMPLES.map(function showTheme(themeSample) {
      return showBannerSample(widthSample, themeSample, contentSample)
    })
  })

  return (
    <SampleGroup
      key={widthSample.width}
      note={widthSample.note}
      title={widthSample.name}
    >
      {cases}
    </SampleGroup>
  )
}

export function MarketingBannersPreview() {
  return <SampleBoard>{WIDTH_SAMPLES.map(showWidthGroup)}</SampleBoard>
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
