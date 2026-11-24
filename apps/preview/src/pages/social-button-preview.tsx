import {
  SocialButton,
  type SocialPlatform,
  type SocialTone,
} from 'base-native/social-button'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/social-button.json'

const socialPlatforms = [
  'google',
  'facebook',
  'apple',
  'twitter',
  'figma',
  'dribble',
] as const

const socialTones = ['brand', 'color', 'gray'] as const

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
  }
}

function readToneLabel(tone: SocialTone): string {
  switch (tone) {
    case 'brand':
      return copy.brand

    case 'color':
      return copy.color

    case 'gray':
      return copy.gray
  }
}

function SocialSample({
  platform,
  tone,
}: {
  platform: SocialPlatform
  tone: SocialTone
}) {
  return (
    <SocialButton
      label={readSocialLabel(platform)}
      platform={platform}
      tone={tone}
    />
  )
}

function showSocialSample(platform: SocialPlatform, tone: SocialTone) {
  return <SocialSample key={platform} platform={platform} tone={tone} />
}

function ToneRow({ tone }: { tone: SocialTone }) {
  function showPlatform(platform: SocialPlatform) {
    return showSocialSample(platform, tone)
  }

  return (
    <View style={looks.block}>
      <Text style={looks.caption}>{readToneLabel(tone)}</Text>
      <View style={looks.row}>{socialPlatforms.map(showPlatform)}</View>
    </View>
  )
}

function showToneRow(tone: SocialTone) {
  return <ToneRow key={tone} tone={tone} />
}

function IconSample({ platform }: { platform: SocialPlatform }) {
  return <SocialButton platform={platform} tone="brand" />
}

function showIconSample(platform: SocialPlatform) {
  return <IconSample key={platform} platform={platform} />
}

export function SocialButtonPreview() {
  return (
    <View style={looks.stack}>
      {socialTones.map(showToneRow)}
      <View style={looks.block}>
        <Text style={looks.caption}>{copy.iconOnly}</Text>
        <View style={looks.row}>{socialPlatforms.map(showIconSample)}</View>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  block: {
    gap: theme.captionGap,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
