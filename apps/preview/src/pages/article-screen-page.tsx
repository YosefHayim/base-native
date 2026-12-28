import { useState } from 'react'
import { Image, StyleSheet } from 'react-native'

import copy from '@/copy/article-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { articleScreenPlayground } from '@/docs/playgrounds/article-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ArticleScreenPreview, ExampleArticle } from './article-screen-preview'

export function ArticleScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={articleScreenPlayground}
      previewPath="/preview/article-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('ArticleWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <TwoArticles />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <ArticleScreenPreview />
    </ComponentPage>
  )
}

// Each article leads to the other one.
function TwoArticles() {
  const [isSecondOpen, setIsSecondOpen] = useState(false)

  function openOtherArticle() {
    setIsSecondOpen(isSecondOpen == false)
  }

  if (isSecondOpen) {
    return (
      <ExampleArticle
        article={copy.nextArticle}
        key="second"
        onBack={openOtherArticle}
      />
    )
  }

  return (
    <ExampleArticle
      article={copy.article}
      key="first"
      next={{
        title: copy.nextArticle.title,
        line: copy.nextArticle.minutes,
        picture: (
          <Image
            source={{ uri: copy.nextArticle.picture }}
            style={looks.nextPicture}
          />
        ),
        onOpen: openOtherArticle,
      }}
      onBack={undefined}
    />
  )
}

const looks = StyleSheet.create({
  nextPicture: {
    width: 72,
    height: 72,
  },
})
