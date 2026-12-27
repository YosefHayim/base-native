import { useLocalSearchParams } from 'expo-router'
import { Image, StyleSheet } from 'react-native'

import copy from '@/copy/article-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'
import { ExampleArticle } from '@/pages/article-screen-preview'

installThemeColors()

const LOOK_INSETS = { top: 47, bottom: 20 }
const NO_INSETS = { top: 0, bottom: 0 }

function leaveScreen() {}

export default function ArticleLookRoute() {
  const { phone } = useLocalSearchParams<{ phone?: string }>()
  const isOnPhone = phone == '1'

  const screen = (
    <ExampleArticle
      article={copy.article}
      insets={isOnPhone ? NO_INSETS : LOOK_INSETS}
      next={{
        title: copy.nextArticle.title,
        line: copy.nextArticle.minutes,
        picture: (
          <Image
            source={{ uri: copy.nextArticle.picture }}
            style={looks.nextPicture}
          />
        ),
        onOpen: leaveScreen,
      }}
    />
  )

  if (isOnPhone) {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  return screen
}

const looks = StyleSheet.create({
  nextPicture: {
    width: 72,
    height: 72,
  },
})
