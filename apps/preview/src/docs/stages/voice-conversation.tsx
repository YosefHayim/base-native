import { useEffect, useMemo, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import type { VoiceOrb, VoiceOrbState } from 'touchmade/voice-orb'

import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface SpokenWord {
  word: string
  levels: readonly number[]
}

interface ConversationCopy {
  showcaseTitle: string
  showcaseTime: string
  showcaseHint: string
  showcaseStart: string
  showcaseAgain: string
  showcaseListening: string
  showcaseThinking: string
  showcaseSpeaking: string
  showcaseStop: string
  showcaseQuestion: readonly SpokenWord[]
  showcaseAnswer: readonly SpokenWord[]
}

interface VoiceConversationProps {
  copy: ConversationCopy
  // The orb, or any drawing with the same props.
  Drawing: typeof VoiceOrb
}

interface RecordedMoment {
  state: VoiceOrbState
  level: number
  question: string
  answer: string
}

const MOMENT_MILLISECONDS = 95
const THINKING_MOMENTS = 24

const restingMoment: RecordedMoment = {
  state: 'idle',
  level: 0,
  question: '',
  answer: '',
}

export function VoiceConversation({ copy, Drawing }: VoiceConversationProps) {
  const [momentIndex, setMomentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const recording = useMemo(
    function recordOnce() {
      return buildRecording(copy)
    },
    [copy],
  )

  const moment = recording[momentIndex] ?? restingMoment
  const isAtEnd = momentIndex == recording.length - 1

  useEffect(
    function playRecording() {
      if (isPlaying == false || isAtEnd) {
        return
      }

      const nextMoment = setTimeout(function showNextMoment() {
        setMomentIndex(momentIndex + 1)
      }, MOMENT_MILLISECONDS)

      return function cancelNextMoment() {
        clearTimeout(nextMoment)
      }
    },
    [isAtEnd, isPlaying, momentIndex],
  )

  function startOrStop(nextState: VoiceOrbState) {
    setMomentIndex(0)
    setIsPlaying(nextState == 'listening')
  }

  function pickIdleLabel() {
    if (isAtEnd) {
      return copy.showcaseAgain
    }

    return copy.showcaseStart
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.time}>{copy.showcaseTime}</Text>
      </View>

      <Drawing
        level={moment.level}
        onStateChange={startOrStop}
        size="lg"
        state={moment.state}
        words={{
          tapToTalk: pickIdleLabel(),
          listening: copy.showcaseListening,
          thinking: copy.showcaseThinking,
          speaking: copy.showcaseSpeaking,
          stopTalking: copy.showcaseStop,
        }}
      />

      <View style={styles.words}>
        {momentIndex == 0 && (
          <Text style={styles.hint}>{copy.showcaseHint}</Text>
        )}

        <Text style={styles.question}>{moment.question}</Text>
        <Text style={styles.answer}>{moment.answer}</Text>
      </View>
    </ShowcaseSheet>
  )
}

// Each word appears with the first sound of it.
function buildRecording(copy: ConversationCopy): RecordedMoment[] {
  const question = joinWords(copy.showcaseQuestion)
  const answer = joinWords(copy.showcaseAnswer)
  const moments = [restingMoment]

  for (const heard of listSounds(copy.showcaseQuestion)) {
    moments.push({
      state: 'listening',
      level: heard.level,
      question: heard.words,
      answer: '',
    })
  }

  const thinking: RecordedMoment = {
    state: 'thinking',
    level: 0,
    question,
    answer: '',
  }

  moments.push(...Array(THINKING_MOMENTS).fill(thinking))

  for (const said of listSounds(copy.showcaseAnswer)) {
    moments.push({
      state: 'speaking',
      level: said.level,
      question,
      answer: said.words,
    })
  }

  moments.push({ state: 'idle', level: 0, question, answer })

  return moments
}

function listSounds(spokenWords: readonly SpokenWord[]) {
  const sounds = []

  for (const [wordIndex, spokenWord] of spokenWords.entries()) {
    const wordsSoFar = spokenWords.slice(0, wordIndex + 1)

    for (const level of spokenWord.levels) {
      sounds.push({ level, words: joinWords(wordsSoFar) })
    }
  }

  return sounds
}

function joinWords(spokenWords: readonly SpokenWord[]): string {
  const words = spokenWords.map(function readWord(spokenWord) {
    return spokenWord.word
  })

  return words.join(' ')
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  time: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  words: {
    minHeight: 128,
    gap: 8,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  question: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  answer: {
    color: design.mutedForeground,
    fontSize: 17,
    letterSpacing: -0.2,
    lineHeight: 24,
  },
})
