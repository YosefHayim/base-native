import { Button } from 'base-native/button'
import { DirectionProvider } from 'base-native/direction'
import {
  SocialButton,
  type SocialButtonLoadingEffect,
  type SocialButtonStatus,
  type SocialPlatform,
} from 'base-native/social-button'
import { Switch } from 'base-native/switch'
import { theme } from 'base-native/theme'
import type { ThemeMode } from 'base-native/theme-toggle'
import { useEffect, useState } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import copy from '@/copy/sign-in-loading.json'
import { installDocsDocument } from '@/docs/theme-document'
import { ThemeScope } from '@/docs/theme-scope'
import { socialButtonSpeed } from '../../../../packages/ui/src/social-button-clock'

installDocsDocument()

interface EffectChoice {
  effect: SocialButtonLoadingEffect
  platform: SocialPlatform
  label: string
}

interface PlatformChoice {
  platform: SocialPlatform
  label: string
}

interface EffectGroup {
  title: string
  choices: readonly EffectChoice[]
}

interface EffectRowProps {
  choice: EffectChoice
  status: SocialButtonStatus
}

interface EffectPanelProps {
  status: SocialButtonStatus
  themeMode: ThemeMode
  title: string
}

interface PlayStep {
  status: SocialButtonStatus
  milliseconds: number
}

// Shown while the owner chooses which effects stay. Not part of the docs.
export function SignInLoadingPage() {
  const { width } = useWindowDimensions()
  const [isSlow, setIsSlow] = useState(false)
  const [stepNumber, setStepNumber] = useState<number | null>(null)
  const status = readStatus(stepNumber)

  useEffect(installDocsDocument, [])

  useEffect(
    function playNextStep() {
      if (stepNumber == null) {
        return undefined
      }

      const timer = setTimeout(function showNextStep() {
        const nextStep = stepNumber + 1

        if (nextStep == PLAY_STEPS.length) {
          setStepNumber(null)

          return
        }

        setStepNumber(nextStep)
      }, PLAY_STEPS[stepNumber]?.milliseconds)

      return function stopPlaying() {
        clearTimeout(timer)
      }
    },
    [stepNumber],
  )

  function pressAll() {
    setStepNumber(0)
  }

  return (
    <ScrollView contentContainerStyle={looks.page} style={looks.screen}>
      <View style={looks.head}>
        <View style={looks.headWords}>
          <Text accessibilityRole="header" style={looks.title}>
            {copy.title}
          </Text>
          <Text style={looks.line}>{copy.line}</Text>
        </View>

        <View style={looks.tools}>
          <View style={looks.slow}>
            <Switch checked={isSlow} onCheckedChange={setIsSlow} />
            <Text style={looks.toolWords}>{copy.slow}</Text>
          </View>
          <Button entrance="none" label={copy.pressAll} onPress={pressAll} />
        </View>
      </View>

      <socialButtonSpeed.Provider value={pickSpeed(isSlow)}>
        <View style={width > 860 && looks.sideBySide}>
          <EffectPanel status={status} themeMode="light" title={copy.light} />
          <EffectPanel status={status} themeMode="dark" title={copy.dark} />
        </View>
      </socialButtonSpeed.Provider>
    </ScrollView>
  )
}

function EffectPanel({ status, themeMode, title }: EffectPanelProps) {
  function showGroup(group: EffectGroup) {
    return (
      <View key={group.title} style={looks.group}>
        <Text style={looks.groupTitle}>{group.title}</Text>

        {group.choices.map(function showChoice(choice) {
          return (
            <EffectRow choice={choice} key={choice.effect} status={status} />
          )
        })}
      </View>
    )
  }

  return (
    <ThemeScope themeMode={themeMode}>
      <View id={`panel-${themeMode}`} style={looks.panel}>
        <Text style={looks.panelTitle}>{title}</Text>
        {EFFECT_GROUPS.map(showGroup)}
        <LongWordsRow status={status} />
        <QuietPlatforms status={status} />
      </View>
    </ThemeScope>
  )
}

interface StatusRowProps {
  status: SocialButtonStatus
}

function LongWordsRow({ status }: StatusRowProps) {
  return (
    <View id="long-words" style={looks.effect}>
      <View style={looks.effectWords}>
        <Text style={looks.effectName}>{copy.longWords}</Text>
        <Text style={looks.effectLine}>{copy.longWordsLine}</Text>
      </View>

      <SocialButton
        doneLabel={copy.done}
        entrance="none"
        failedLabel={copy.longFailed}
        label={copy.google}
        loadingLabel={copy.longLoading}
        platform="google"
        status={status}
        variant="color"
      />

      <DirectionProvider direction="rtl" entrance="none">
        <SocialButton
          entrance="none"
          failedLabel={copy.hebrewFailed}
          label={copy.hebrewLabel}
          loadingLabel={copy.hebrewLoading}
          platform="github"
          status={status}
        />
      </DirectionProvider>
    </View>
  )
}

function QuietPlatforms({ status }: StatusRowProps) {
  return (
    <View id="quiet-platforms" style={looks.effect}>
      <View style={looks.effectWords}>
        <Text style={looks.effectName}>{copy.everyOther}</Text>
        <Text style={looks.effectLine}>{copy.everyOtherLine}</Text>
      </View>

      <View style={looks.platforms}>
        {QUIET_PLATFORMS.map(function showPlatform({ platform, label }) {
          return (
            <SocialButton
              entrance="none"
              key={platform}
              label={label}
              platform={platform}
              status={status}
              style={looks.platform}
            />
          )
        })}
      </View>
    </View>
  )
}

function EffectRow({ choice, status }: EffectRowProps) {
  const { effect, label, platform } = choice

  return (
    <View id={`effect-${effect}`} style={looks.effect}>
      <View style={looks.effectWords}>
        <Text style={looks.effectName}>{copy.effects[effect]}</Text>
        <Text style={looks.effectLine}>{copy.lines[effect]}</Text>
      </View>

      <SocialButton
        doneLabel={copy.done}
        entrance="none"
        failedLabel={copy.failed}
        label={label}
        loadingEffect={effect}
        platform={platform}
        status={status}
      />

      <View style={looks.smallButtons}>
        <SocialButton
          entrance="none"
          label={label}
          loadingEffect={effect}
          platform={platform}
          size="md"
          status={status}
          style={looks.mediumButton}
          variant="color"
        />
        <SocialButton
          entrance="none"
          loadingEffect={effect}
          platform={platform}
          status={status}
        />
      </View>

      <SocialButton
        entrance="none"
        label={label}
        loadingEffect={effect}
        platform={platform}
        size="md"
        status={status}
        variant="gray"
      />
    </View>
  )
}

function pickSpeed(isSlow: boolean): number {
  if (isSlow) {
    return 0.25
  }

  return 1
}

function readStatus(stepNumber: number | null): SocialButtonStatus {
  if (stepNumber == null) {
    return 'loading'
  }

  return PLAY_STEPS[stepNumber]?.status ?? 'loading'
}

const PLAY_STEPS: readonly PlayStep[] = [
  { status: 'idle', milliseconds: 700 },
  { status: 'loading', milliseconds: 4200 },
  { status: 'done', milliseconds: 2200 },
  { status: 'idle', milliseconds: 700 },
  { status: 'loading', milliseconds: 2600 },
  { status: 'failed', milliseconds: 3600 },
]

const EFFECT_GROUPS: readonly EffectGroup[] = [
  {
    title: copy.groups.light,
    choices: [
      { effect: 'edge', platform: 'google', label: copy.google },
      { effect: 'glass', platform: 'apple', label: copy.apple },
      { effect: 'relay', platform: 'slack', label: copy.slack },
      { effect: 'quiet', platform: 'linkedin', label: copy.linkedin },
    ],
  },
  {
    title: copy.groups.surface,
    choices: [
      { effect: 'squares', platform: 'github', label: copy.github },
      { effect: 'bars', platform: 'spotify', label: copy.spotify },
      { effect: 'tiles', platform: 'microsoft', label: copy.microsoft },
      { effect: 'beams', platform: 'twitter', label: copy.twitter },
    ],
  },
  {
    title: copy.groups.around,
    choices: [
      { effect: 'voice', platform: 'discord', label: copy.discord },
      { effect: 'cursor', platform: 'figma', label: copy.figma },
    ],
  },
]

const QUIET_PLATFORMS: readonly PlatformChoice[] = [
  { platform: 'facebook', label: copy.facebook },
  { platform: 'dribble', label: copy.dribble },
  { platform: 'gitlab', label: copy.gitlab },
  { platform: 'twitch', label: copy.twitch },
  { platform: 'dropbox', label: copy.dropbox },
  { platform: 'reddit', label: copy.reddit },
  { platform: 'notion', label: copy.notion },
  { platform: 'amazon', label: copy.amazon },
  { platform: 'line', label: copy['line-platform'] },
  { platform: 'tiktok', label: copy.tiktok },
  { platform: 'zoom', label: copy.zoom },
]

const looks = StyleSheet.create({
  platforms: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  platform: {
    flexBasis: 120,
    flexGrow: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  page: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
    gap: 24,
  },
  head: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  headWords: {
    flexShrink: 1,
    gap: 6,
  },
  title: {
    color: theme.foreground,
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  slow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolWords: {
    color: theme.foreground,
    fontSize: 14,
  },
  sideBySide: {
    flexDirection: 'row',
  },
  panel: {
    flex: 1,
    minWidth: 0,
    gap: 40,
    paddingHorizontal: 24,
    paddingVertical: 28,
    backgroundColor: theme.background,
  },
  panelTitle: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  group: {
    gap: 28,
  },
  groupTitle: {
    color: theme.mutedForeground,
    fontSize: 14,
  },
  effect: {
    gap: 12,
  },
  effectWords: {
    gap: 2,
  },
  effectName: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  effectLine: {
    color: theme.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  smallButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mediumButton: {
    flex: 1,
  },
})
