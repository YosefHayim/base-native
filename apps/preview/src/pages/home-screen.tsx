import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useRouter } from 'expo-router'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import copy from '@/copy/home.json'
import { CodeBox } from '@/docs/code-box'
import { PageTitle } from '@/docs/page-title'
import { GroupIndex } from '@/home/group-index'
import { StayScene } from '@/home/stay-scene'
import { ThemeComparison } from '@/home/theme-comparison'

const narrowWindowWidth = 768
const narrowestWindowForTwoColumns = 1190

interface SectionHeadingProps {
  title: string
  line: string
}

export function HomeScreen() {
  const router = useRouter()

  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowWindowWidth
  const isStacked = viewport.width < narrowestWindowForTwoColumns
  const narrowSection = isNarrow && looks.narrowSection

  function handleBrowse() {
    router.push('/components')
  }

  function handleStart() {
    router.push('/getting-started')
  }

  return (
    <View style={looks.page}>
      <PageTitle title={copy.title} />

      <View style={[looks.section, looks.opening, narrowSection]}>
        <View style={[looks.claim, isStacked && looks.stackedClaim]}>
          <Text
            aria-level={1}
            role="heading"
            style={[looks.headline, isNarrow && looks.narrowHeadline]}
          >
            {copy.headline}
          </Text>

          <View style={looks.offer}>
            <Text style={looks.introduction}>{copy.introduction}</Text>
            <View style={looks.actions}>
              <Button
                entrance="none"
                label={copy.browse}
                size="large"
                onPress={handleBrowse}
              />
              <Button
                entrance="none"
                label={copy.start}
                size="large"
                variant="outline"
                onPress={handleStart}
              />
            </View>
          </View>
        </View>

        <StayScene />
      </View>

      <View style={[looks.section, narrowSection]}>
        <SectionHeading line={copy.groupsLine} title={copy.groupsTitle} />
        <GroupIndex />
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.allGroups}
            size="large"
            variant="outline"
            onPress={handleBrowse}
          />
        </View>
      </View>

      <View style={[looks.section, looks.themeHeading, narrowSection]}>
        <SectionHeading line={copy.themeLine} title={copy.themeTitle} />
      </View>
      <ThemeComparison />

      <View style={[looks.section, looks.ending, narrowSection]}>
        <SectionHeading line={copy.startLine} title={copy.startTitle} />
        <View style={looks.command}>
          <CodeBox sample={copy.installCommand} />
        </View>
      </View>
    </View>
  )
}

function SectionHeading({ title, line }: SectionHeadingProps) {
  return (
    <View style={looks.sectionHeading}>
      <Text aria-level={2} role="heading" style={looks.sectionTitle}>
        {title}
      </Text>
      <Text style={looks.introduction}>{line}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
  },
  section: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    gap: 40,
    paddingHorizontal: 40,
    paddingVertical: 96,
  },
  narrowSection: {
    gap: 28,
    paddingHorizontal: 20,
    paddingVertical: 56,
  },
  opening: {
    gap: 36,
    paddingTop: 44,
    paddingBottom: 32,
  },
  claim: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 48,
  },
  stackedClaim: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 20,
  },
  headline: {
    maxWidth: 640,
    color: theme.foreground,
    fontSize: 72,
    fontWeight: '600',
    letterSpacing: -3,
    lineHeight: 74,
  },
  narrowHeadline: {
    fontSize: 44,
    letterSpacing: -1.6,
    lineHeight: 47,
  },
  offer: {
    maxWidth: 420,
    gap: 24,
  },
  introduction: {
    color: theme.mutedForeground,
    fontSize: 17,
    lineHeight: 27,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sectionHeading: {
    maxWidth: 600,
    gap: 12,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: 42,
    fontWeight: '600',
    letterSpacing: -1.5,
    lineHeight: 48,
  },
  themeHeading: {
    paddingBottom: 48,
  },
  ending: {
    paddingVertical: 128,
  },
  command: {
    width: '100%',
    maxWidth: 480,
  },
})
