import { useState } from 'react'
import { Image, StyleSheet } from 'react-native'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import { ExampleArticle } from './examples'
import copy from './words.json'

export function ArticleScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <TwoArticles />
    </ScreenPhone>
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
            style={styles.nextPicture}
          />
        ),
        onOpen: openOtherArticle,
      }}
      onBack={undefined}
    />
  )
}

const styles = StyleSheet.create({
  nextPicture: {
    width: 72,
    height: 72,
  },
})
