import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Markdown } from 'touchmade/markdown'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/streaming-text.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { useUnevenAnswer } from './streaming-text-feed'

export function StreamingTextExamples() {
  const answer = useUnevenAnswer(copy.paceAnswer, 'done')
  const listAnswer = useUnevenAnswer(copy.togetherAnswer, 'done')

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.paceNote} title={copy.paceTitle}>
        <ExampleCase api={copy.rawApi} name={copy.rawName} span="half">
          <View style={styles.answer}>
            <Text style={styles.raw}>{answer.text}</Text>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <View style={styles.answer}>
            <StreamingText status={answer.status} text={answer.text} />
            <SendAgainButton onPress={answer.askAgain} />
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.togetherNote} title={copy.togetherTitle}>
        <ExampleCase
          api={copy.togetherApi}
          name={copy.togetherName}
          span="full"
        >
          <View style={[styles.answer, styles.formatted]}>
            <StreamingText
              renderText={showMarkdown}
              status={listAnswer.status}
              text={listAnswer.text}
            />
            <SendAgainButton onPress={listAnswer.askAgain} />
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StreamingText size="sm" text={copy.sizeText} />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <StreamingText size="lg" text={copy.sizeText} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function showMarkdown(shownText: string, isArriving: boolean) {
  return <Markdown streaming={isArriving} text={shownText} />
}

interface SendAgainButtonProps {
  onPress: () => void
}

function SendAgainButton({ onPress }: SendAgainButtonProps) {
  return (
    <View style={styles.again}>
      <Button
        entrance="none"
        label={copy.paceAgain}
        onPress={onPress}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  answer: {
    alignSelf: 'stretch',
    minHeight: 262,
  },
  formatted: {
    minHeight: 380,
  },
  raw: {
    color: design.foreground,
    fontSize: design.bodySize,
    lineHeight: design.bodySize * 1.55,
  },
  again: {
    alignItems: 'flex-start',
    marginTop: 'auto',
    paddingTop: 16,
  },
})
