import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  ScrollProgress,
  ScrollProgressGroup,
  ScrollProgressView,
} from 'touchmade/scroll-progress'
import { Text } from 'touchmade/text'

import copy from '@/copy/scroll-progress.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { Recipe } from '@/examples/navigation/scroll-progress-recipe'

export function ScrollProgressExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.barApi} name={copy.barName} span="full">
          <ScrollProgressGroup style={looks.page}>
            <ScrollProgress entrance="none" variant="bar" />
            <ScrollProgressView
              contentStyle={looks.text}
              label={copy.showcaseLabel}
              style={looks.window}
            >
              <Recipe />
            </ScrollProgressView>
          </ScrollProgressGroup>
        </ExampleCase>

        <ExampleCase api={copy.lineApi} name={copy.lineName} span="half">
          <ScrollProgressGroup style={looks.page}>
            <ScrollProgress entrance="none" />
            <PlainText />
          </ScrollProgressGroup>
        </ExampleCase>

        <ExampleCase api={copy.ringApi} name={copy.ringName} span="half">
          <ScrollProgressGroup style={looks.page}>
            <PlainText />
            <View style={looks.corner}>
              <ScrollProgress entrance="none" variant="ring" />
            </View>
          </ScrollProgressGroup>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function PlainText() {
  return (
    <ScrollProgressView
      contentStyle={looks.plain}
      label={copy.plainLabel}
      style={looks.window}
    >
      <Text style={looks.title}>{copy.plainTitle}</Text>
      {copy.plainParagraphs.map(function showParagraph(paragraph) {
        return (
          <Text key={paragraph} style={looks.paragraph}>
            {paragraph}
          </Text>
        )
      })}
    </ScrollProgressView>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  window: {
    height: 260,
  },
  text: {
    paddingTop: 12,
  },
  plain: {
    gap: 12,
    paddingVertical: 20,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  paragraph: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
  corner: {
    position: 'absolute',
    end: 4,
    bottom: 8,
    borderRadius: 22,
    backgroundColor: design.background,
    boxShadow: design.panelShadow,
  },
})
