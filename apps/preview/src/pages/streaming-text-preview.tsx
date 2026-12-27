import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Markdown } from 'base-native/markdown'
import { StreamingText } from 'base-native/streaming-text'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/streaming-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { useUnevenAnswer } from './streaming-text-feed'

export function StreamingTextPreview() {
  const answer = useUnevenAnswer(copy.paceAnswer, 'done')
  const listAnswer = useUnevenAnswer(copy.togetherAnswer, 'done')

  return (
    <SampleBoard>
      <SampleGroup note={copy.paceNote} title={copy.paceTitle}>
        <SampleCase api={copy.rawApi} name={copy.rawName} span="half">
          <View style={looks.answer}>
            <Text style={looks.raw}>{answer.text}</Text>
          </View>
        </SampleCase>

        <SampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <View style={looks.answer}>
            <StreamingText status={answer.status} text={answer.text} />
            <SendAgainButton onPress={answer.askAgain} />
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.togetherNote} title={copy.togetherTitle}>
        <SampleCase api={copy.togetherApi} name={copy.togetherName} span="full">
          <View style={[looks.answer, looks.formatted]}>
            <StreamingText
              renderText={showMarkdown}
              status={listAnswer.status}
              text={listAnswer.text}
            />
            <SendAgainButton onPress={listAnswer.askAgain} />
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StreamingText size="sm" text={copy.sizeText} />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <StreamingText size="lg" text={copy.sizeText} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.again}>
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

const looks = StyleSheet.create({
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
