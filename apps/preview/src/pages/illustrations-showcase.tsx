import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  Illustration,
  type IllustrationSubject,
} from 'base-native/illustration'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/illustrations.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Moment = 'empty' | 'offline' | 'done'

interface MomentWords {
  subject: IllustrationSubject
  title: string
  line: string
  action: string
  next: Moment
}

// A receipts screen: nothing there, then no connection, then all done.
export function IllustrationsShowcase() {
  const [moment, setMoment] = useState<Moment>('empty')
  const { subject, title, line, action, next } = MOMENTS[moment]

  function goOn() {
    setMoment(next)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.screen}>
        <Illustration key={moment} subject={subject} />

        <View style={looks.words}>
          <Text style={looks.title}>{title}</Text>
          <Text style={looks.line}>{line}</Text>
        </View>
      </View>

      <Button label={action} onPress={goOn} />
    </ShowcaseSheet>
  )
}

const MOMENTS: Record<Moment, MomentWords> = {
  empty: {
    subject: 'documents',
    title: copy.showcaseEmptyTitle,
    line: copy.showcaseEmptyLine,
    action: copy.showcaseEmptyAction,
    next: 'offline',
  },
  offline: {
    subject: 'cloud',
    title: copy.showcaseOfflineTitle,
    line: copy.showcaseOfflineLine,
    action: copy.showcaseOfflineAction,
    next: 'done',
  },
  done: {
    subject: 'credit-card',
    title: copy.showcaseDoneTitle,
    line: copy.showcaseDoneLine,
    action: copy.showcaseDoneAction,
    next: 'empty',
  },
}

const looks = StyleSheet.create({
  screen: {
    alignItems: 'center',
    gap: 16,
  },
  words: {
    minHeight: 72,
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  line: {
    maxWidth: 260,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
})
