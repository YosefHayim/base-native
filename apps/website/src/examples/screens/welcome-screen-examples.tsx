import { StyleSheet } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { WelcomeScreen } from 'touchmade/welcome-screen'

import copy from '@/copy/welcome-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  BoardPicture,
  hebrewWelcomePages,
  welcomePages,
} from '@/docs/example-apps/welcome-pictures-example'

const { opensAnotherScreen } = exampleApp

const germanPages = [
  {
    title: copy.german.title,
    line: copy.german.line,
    picture: <BoardPicture />,
  },
]

export function WelcomeScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.pagesLine} name={copy.states.pages}>
        <WelcomeScreen
          pages={welcomePages}
          onSignIn={opensAnotherScreen}
          onStart={opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.oneLine} name={copy.states.one}>
        <WelcomeScreen
          pages={welcomePages.slice(1, 2)}
          onStart={opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.longLine} name={copy.states.long}>
        <WelcomeScreen
          pages={germanPages}
          words={copy.germanWords}
          onSignIn={opensAnotherScreen}
          onStart={opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.rightToLeftLine}
        name={copy.states.rightToLeft}
      >
        <DirectionProvider
          direction="rtl"
          entrance="none"
          style={styles.wholePhone}
        >
          <WelcomeScreen
            pages={hebrewWelcomePages}
            words={copy.hebrew}
            onSignIn={opensAnotherScreen}
            onStart={opensAnotherScreen}
          />
        </DirectionProvider>
      </ScreenState>
    </ScreenStates>
  )
}

const styles = StyleSheet.create({
  // The screen of the drawn phone, because the provider has no size itself.
  wholePhone: {
    width: 390,
    height: 760,
  },
})
