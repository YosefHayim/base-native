import {
  Illustration,
  type IllustrationSize,
  type IllustrationState,
  type IllustrationSubject,
} from 'base-native/illustrations'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/illustrations.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ExampleCase {
  id: string
  subject: IllustrationSubject
  size: IllustrationSize
  name: string
  api: string
}

interface CenterCase {
  id: string
  subject: IllustrationSubject
  size: IllustrationSize
  state: IllustrationState
  name: string
  api: string
  mark: string
  tone: string
}

interface CenterMarkProps {
  mark: string
  tone: string
}

function CenterMark({ mark, tone }: CenterMarkProps) {
  return <Text style={[looks.mark, { color: tone }]}>{mark}</Text>
}

function showExample(item: ExampleCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="quarter">
      <Illustration entrance="none" size={item.size} subject={item.subject} />
    </SampleCase>
  )
}

function showCenter(item: CenterCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="third">
      <Illustration
        entrance="none"
        size={item.size}
        state={item.state}
        subject={item.subject}
      >
        <CenterMark mark={item.mark} tone={item.tone} />
      </Illustration>
    </SampleCase>
  )
}

export function IllustrationsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.smallNote} title={copy.small}>
        {SMALL_EXAMPLES.map(showExample)}
      </SampleGroup>

      <SampleGroup note={copy.mediumNote} title={copy.medium}>
        {MEDIUM_EXAMPLES.map(showExample)}
      </SampleGroup>

      <SampleGroup note={copy.largeNote} title={copy.large}>
        {LARGE_EXAMPLES.map(showExample)}
      </SampleGroup>

      <SampleGroup note={copy.centersNote} title={copy.centersTitle}>
        {CENTER_CASES.map(showCenter)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  mark: {
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
})

const SMALL_EXAMPLES: readonly ExampleCase[] = [
  {
    id: 'box-sm',
    subject: 'box',
    size: 'sm',
    name: copy.boxSmall,
    api: copy.boxSmallApi,
  },
  {
    id: 'cloud-sm',
    subject: 'cloud',
    size: 'sm',
    name: copy.cloudSmall,
    api: copy.cloudSmallApi,
  },
  {
    id: 'card-sm',
    subject: 'credit-card',
    size: 'sm',
    name: copy.cardSmall,
    api: copy.cardSmallApi,
  },
  {
    id: 'documents-sm',
    subject: 'documents',
    size: 'sm',
    name: copy.documentsSmall,
    api: copy.documentsSmallApi,
  },
]

const MEDIUM_EXAMPLES: readonly ExampleCase[] = [
  {
    id: 'box-md',
    subject: 'box',
    size: 'md',
    name: copy.boxMedium,
    api: copy.boxMediumApi,
  },
  {
    id: 'cloud-md',
    subject: 'cloud',
    size: 'md',
    name: copy.cloudMedium,
    api: copy.cloudMediumApi,
  },
  {
    id: 'card-md',
    subject: 'credit-card',
    size: 'md',
    name: copy.cardMedium,
    api: copy.cardMediumApi,
  },
  {
    id: 'documents-md',
    subject: 'documents',
    size: 'md',
    name: copy.documentsMedium,
    api: copy.documentsMediumApi,
  },
]

const LARGE_EXAMPLES: readonly ExampleCase[] = [
  {
    id: 'box-lg',
    subject: 'box',
    size: 'lg',
    name: copy.boxLarge,
    api: copy.boxLargeApi,
  },
  {
    id: 'cloud-lg',
    subject: 'cloud',
    size: 'lg',
    name: copy.cloudLarge,
    api: copy.cloudLargeApi,
  },
  {
    id: 'card-lg',
    subject: 'credit-card',
    size: 'lg',
    name: copy.cardLarge,
    api: copy.cardLargeApi,
  },
  {
    id: 'documents-lg',
    subject: 'documents',
    size: 'lg',
    name: copy.documentsLarge,
    api: copy.documentsLargeApi,
  },
]

const CENTER_CASES: readonly CenterCase[] = [
  {
    id: 'empty-center',
    subject: 'box',
    size: 'md',
    state: 'empty',
    name: copy.emptyCenter,
    api: copy.emptyCenterApi,
    mark: copy.questionMark,
    tone: theme.foreground,
  },
  {
    id: 'error-center',
    subject: 'cloud',
    size: 'md',
    state: 'error',
    name: copy.errorCenter,
    api: copy.errorCenterApi,
    mark: copy.exclamationMark,
    tone: theme.destructive,
  },
]
