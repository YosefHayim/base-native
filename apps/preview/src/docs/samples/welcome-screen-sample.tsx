import { WelcomeScreen } from 'base-native/welcome-screen'

import { exampleApp } from '../example-app'
import { welcomePages } from '../welcome-pictures-example'
import { ScreenSample } from './screen-sample'

export function WelcomeScreenSample() {
  return (
    <ScreenSample>
      <WelcomeScreen
        pages={welcomePages.slice(1)}
        onStart={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
