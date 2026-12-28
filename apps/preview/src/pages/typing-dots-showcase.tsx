import { useEffect, useRef, useState } from 'react'
import {
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TypingDots, type TypingPerson } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'
import { facesByName, giveFace } from '@/docs/example-people'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ChatLine {
  name: string | null
  text: string
}

interface ChatMoment {
  after: number
  writers: readonly TypingPerson[]
  line: ChatLine | null
}

const NOBODY: readonly TypingPerson[] = []

export function TypingDotsShowcase() {
  const [lines, setLines] = useState<readonly ChatLine[]>(copy.showcaseLines)
  const [writers, setWriters] = useState(NOBODY)
  const [askedCount, setAskedCount] = useState(0)
  const [comingMoments, setComingMoments] = useState<readonly ChatMoment[]>([])
  const thread = useRef<ScrollViewInstance>(null)

  const nextChoice = copy.showcaseChoices[askedCount]
  const isBusy = comingMoments.length > 0

  useEffect(
    function playNextMoment() {
      const [moment, ...laterMoments] = comingMoments

      if (moment == null) {
        return undefined
      }

      const timer = setTimeout(function playMoment() {
        const { line } = moment

        if (line != null) {
          setLines(function addLine(earlierLines) {
            return [...earlierLines, line]
          })
        }

        setWriters(moment.writers)
        setComingMoments(laterMoments)
      }, moment.after)

      return function stopMoment() {
        clearTimeout(timer)
      }
    },
    [comingMoments],
  )

  function askNext() {
    if (nextChoice == null) {
      setLines(copy.showcaseLines)
      setAskedCount(0)
      return
    }

    setLines([...lines, { name: null, text: nextChoice.ask }])
    setAskedCount(askedCount + 1)
    setComingMoments(planAnswers(nextChoice.answers))
  }

  function scrollToLatest() {
    thread.current?.scrollToEnd({ animated: false })
  }

  let buttonLabel = copy.showcaseRestart

  if (nextChoice != null) {
    buttonLabel = nextChoice.ask
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.members}>{copy.showcaseMembers}</Text>
      </View>

      <ScrollView
        contentContainerStyle={looks.lines}
        onContentSizeChange={scrollToLatest}
        ref={thread}
        style={looks.thread}
      >
        {lines.map(showLine)}
        <TypingDots people={writers} />
      </ScrollView>

      <Button
        disabled={isBusy}
        entrance="none"
        label={buttonLabel}
        onPress={askNext}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function showLine(line: ChatLine) {
  if (line.name == null) {
    return (
      <Bubble align="end" key={line.text}>
        <BubbleContent>{line.text}</BubbleContent>
      </Bubble>
    )
  }

  return (
    <View key={line.text} style={looks.theirs}>
      <Avatar
        blinks={false}
        entrance="none"
        name={line.name}
        person={facesByName[line.name]}
        size="sm"
      />
      <View style={looks.theirWords}>
        <Bubble entrance="fade" style={looks.theirBubble} variant="muted">
          <BubbleContent>{line.text}</BubbleContent>
        </Bubble>
      </View>
    </View>
  )
}

// The first writes alone, then the second joins, and each answer takes its
// writer away.
function planAnswers(answers: readonly ChatLine[]): ChatMoment[] {
  const [first, second] = answers

  if (first == null || second == null) {
    return []
  }

  const firstWriter = giveFace({ name: String(first.name) })
  const secondWriter = giveFace({ name: String(second.name) })

  return [
    { after: 700, writers: [firstWriter], line: null },
    { after: 1600, writers: [firstWriter, secondWriter], line: null },
    { after: 1700, writers: [secondWriter], line: first },
    { after: 1900, writers: NOBODY, line: second },
  ]
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  members: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  thread: {
    height: 268,
    flexGrow: 0,
  },
  lines: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 10,
  },
  theirs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  theirWords: {
    flex: 1,
  },
  theirBubble: {
    maxWidth: '92%',
  },
})
