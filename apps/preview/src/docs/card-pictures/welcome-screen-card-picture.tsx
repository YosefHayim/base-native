import { WelcomeScreen } from 'touchmade/welcome-screen'

import { exampleApp } from '../example-app'
import { welcomePages } from '../welcome-pictures-example'
import { ScreenCardPicture } from './screen-card-picture'

export function WelcomeScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <WelcomeScreen
        pages={welcomePages.slice(1)}
        onStart={exampleApp.opensAnotherScreen}
      />
    </ScreenCardPicture>
  )
}
