import { ProfileScreen } from 'base-native/profile-screen'

import copy from '@/copy/profile-screen.json'
import { exampleApp } from '@/docs/example-app'
import { ProfileExample } from '@/docs/profile-example'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

export function ProfileScreenPreview() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.ownLine} name={copy.states.own}>
        <ProfileExample />
      </ScreenState>
      <ScreenState line={copy.states.newLine} name={copy.states.new}>
        <ProfileScreen
          person={copy.newPerson}
          onBack={exampleApp.opensAnotherScreen}
          onEdit={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.otherLine} name={copy.states.other}>
        <ProfileScreen
          numbers={copy.numbers}
          person={copy.otherPerson}
          onBack={exampleApp.opensAnotherScreen}
          onShare={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.longLine} name={copy.states.long}>
        <ProfileScreen
          numbers={copy.numbers}
          person={{ ...copy.otherPerson, name: copy.longName }}
          words={copy.german}
          onBack={exampleApp.opensAnotherScreen}
          onEdit={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
