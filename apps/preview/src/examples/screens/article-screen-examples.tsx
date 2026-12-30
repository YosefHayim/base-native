import type { ComponentProps } from 'react'
import { Image, StyleSheet } from 'react-native'
import { type ArticlePart, ArticleScreen } from 'touchmade/article-screen'
import { Avatar } from 'touchmade/avatar'

import copy from '@/copy/article-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

type ArticleCopy = typeof copy.article | typeof copy.nextArticle

interface ExampleArticleProps
  extends Partial<ComponentProps<typeof ArticleScreen>> {
  article: ArticleCopy
}

const MIDDLE_PART = 6
const LAST_PART = copy.article.parts.length - 1

const makeLettersHuge: ScreenStep[] = [
  { press: 'Letter size' },
  { press: 'Huge letters' },
]

export function ArticleScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.openingLine} name={copy.states.opening}>
        <ExampleArticle article={copy.article} />
      </ScreenState>
      <ScreenState
        line={copy.states.lettersLine}
        name={copy.states.letters}
        steps={makeLettersHuge}
      >
        <ExampleArticle article={copy.article} firstPart={MIDDLE_PART} />
      </ScreenState>
      <ScreenState
        line={copy.states.comingBackLine}
        name={copy.states.comingBack}
      >
        <ExampleArticle article={copy.article} firstPart={MIDDLE_PART} />
      </ScreenState>
      <ScreenState line={copy.states.finishedLine} name={copy.states.finished}>
        <ExampleArticle
          article={copy.article}
          firstPart={LAST_PART}
          next={{
            title: copy.nextArticle.title,
            line: copy.nextArticle.minutes,
            onOpen: exampleApp.opensAnotherScreen,
          }}
        />
      </ScreenState>
    </ScreenStates>
  )
}

export function ExampleArticle({
  article,
  ...screenProps
}: ExampleArticleProps) {
  return (
    <ArticleScreen
      author={{
        name: article.author,
        picture: <Avatar name={article.author} size="lg" />,
      }}
      line={article.line}
      parts={readArticleParts(article)}
      picture={
        <Image
          accessibilityLabel={article.pictureLabel}
          source={{ uri: article.picture }}
          style={styles.picture}
        />
      }
      publishedOn={article.publishedOn}
      title={article.title}
      onBack={exampleApp.opensAnotherScreen}
      {...screenProps}
    />
  )
}

// A copy file can't say that a kind is one out of three.
export function readArticleParts(article: ArticleCopy): ArticlePart[] {
  return article.parts.map(function readPart({ kind, text }) {
    if (kind == 'heading' || kind == 'quote') {
      return { kind, text }
    }

    return { kind: 'paragraph', text }
  })
}

const styles = StyleSheet.create({
  picture: {
    width: '100%',
    aspectRatio: 1.5,
  },
})
