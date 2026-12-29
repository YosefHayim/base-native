import { EditProfileScreen } from 'touchmade/edit-profile-screen'

import copy from '@/copy/edit-profile-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { noa } from '@/docs/example-apps/example-people'
import { checkExampleUserName } from '@/docs/example-apps/example-user-names'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeTakenUserName: ScreenStep[] = [
  { typeInto: 'User name', words: copy.typedUserName },
]

const typeFreeUserName: ScreenStep[] = [
  { typeInto: 'User name', words: copy.freeUserName },
]

const leaveWithChanges: ScreenStep[] = [
  { typeInto: 'Name', words: copy.changedName },
  { press: 'Back' },
]

const typeNewName: ScreenStep[] = [
  { typeInto: 'Name', words: copy.newName },
  { leave: 'Name' },
]

const save: ScreenStep[] = [{ press: 'Save' }]

const tooLongProfile = { ...copy.profile, about: copy.longAbout }

export function EditProfileScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.takenLine}
        name={copy.states.taken}
        steps={typeTakenUserName}
      >
        <EditProfileScreen
          defaultProfile={copy.profile}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onCheckUserName={checkExampleUserName}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.freeLine}
        name={copy.states.free}
        steps={typeFreeUserName}
      >
        <EditProfileScreen
          defaultProfile={copy.profile}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onCheckUserName={checkExampleUserName}
          onChoosePicture={exampleApp.opensAnotherScreen}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.leavingLine}
        name={copy.states.leaving}
        steps={leaveWithChanges}
      >
        <EditProfileScreen
          defaultProfile={copy.profile}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.newLine}
        name={copy.states.new}
        steps={typeNewName}
      >
        <EditProfileScreen
          words={copy.finishing}
          onCheckUserName={checkExampleUserName}
          onChoosePicture={exampleApp.opensAnotherScreen}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.tooLongLine}
        name={copy.states.tooLong}
        steps={save}
      >
        <EditProfileScreen
          defaultProfile={tooLongProfile}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={save}
      >
        <EditProfileScreen
          defaultProfile={copy.profile}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onSave={exampleApp.losesConnection}
        />
      </ScreenState>
    </ScreenStates>
  )
}
