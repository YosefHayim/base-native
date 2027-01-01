import { WelcomeScreen } from 'touchmade/welcome-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { welcomePages } from '@/docs/example-apps/welcome-pictures-example'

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
