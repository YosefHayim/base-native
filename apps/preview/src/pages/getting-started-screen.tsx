import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/getting-started.json'
import { CodeBox } from '@/docs/code-box'
import { docsColors } from '@/docs/docs-colors'
import { InstallSection } from '@/docs/install-section'
import { PageTitle } from '@/docs/page-title'

interface StepProps {
  title: string
  line: string
  children: ReactNode
}

export function GettingStartedScreen() {
  const router = useRouter()

  function handleBrowse() {
    router.push('/components')
  }

  return (
    <View style={looks.page}>
      <PageTitle title={copy.title} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {copy.title}
        </Text>
        <Text style={looks.line}>{copy.description}</Text>
      </View>

      <Step line={copy.needsLine} title={copy.needsTitle}>
        <CodeBox sample={copy.needsCommand} />
      </Step>

      <Step line={copy.addLine} title={copy.addTitle}>
        <InstallSection
          manualImport={copy.addImport}
          npmCommand={copy.addCommand}
        />
        <Text style={looks.line}>{copy.filesLine}</Text>
        <CodeBox sample={copy.files} />
      </Step>

      <Step line={copy.useLine} title={copy.useTitle}>
        <View style={looks.live}>
          <Button entrance="none" label={copy.useLabel} />
        </View>
        <CodeBox sample={copy.useCode} />
      </Step>

      <Step line={copy.ownLine} title={copy.ownTitle}>
        <CodeBox sample={copy.ownCode} />
      </Step>

      <Step line={copy.fieldsLine} title={copy.fieldsTitle}>
        <CodeBox sample={copy.fieldsCode} />
      </Step>

      <Step line={copy.datesLine} title={copy.datesTitle}>
        <CodeBox sample={copy.datesCode} />
      </Step>

      <Step line={copy.wordsLine} title={copy.wordsTitle}>
        <CodeBox sample={copy.wordsCode} />
      </Step>

      <Step line={copy.agentLine} title={copy.agentTitle}>
        <CodeBox sample={copy.agentCommand} />
        <Text style={looks.line}>{copy.agentAskLine}</Text>
      </Step>

      <View style={looks.ending}>
        <Button
          entrance="none"
          label={copy.browse}
          size="lg"
          onPress={handleBrowse}
        />
      </View>
    </View>
  )
}

function Step({ title, line, children }: StepProps) {
  return (
    <View style={looks.step}>
      <View style={looks.stepHeading}>
        <Text aria-level={2} role="heading" style={looks.stepTitle}>
          {title}
        </Text>
        <Text style={looks.line}>{line}</Text>
      </View>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 1000,
    alignItems: 'flex-start',
    gap: 60,
  },
  heading: {
    gap: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 26,
  },
  step: {
    width: '100%',
    maxWidth: 760,
    gap: 16,
  },
  stepHeading: {
    gap: 6,
  },
  stepTitle: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  live: {
    alignItems: 'center',
    paddingVertical: 48,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  ending: {
    alignItems: 'flex-start',
  },
})
