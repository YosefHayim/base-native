import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { describePerson } from 'touchmade/people-from-name'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { StreakMap } from 'touchmade/streak-map'
import copy from '@/copy/edit-profile-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { noa } from '@/docs/example-apps/example-people'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const refuseUserName = exampleApp.saysNo({
  field: 'userName',
  message: copy.justTaken,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

async function findFree() {
  return { isFree: true }
}

async function findTaken() {
  return { isFree: false, ideas: copy.ideas }
}

// The code under the phone shows what each of them answers.
runsLine(findFree, {
  handlerName: 'checkUserName',
  line: 'return Promise.resolve({ isFree: true })',
  uses: EditProfileScreen,
})

runsLine(findTaken, {
  handlerName: 'checkUserName',
  line: "return Promise.resolve({ isFree: false, ideas: ['noa.pots'] })",
  uses: EditProfileScreen,
})

export const editProfileScreenPlayground = createPlayground({
  control: EditProfileScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...settingsKitParts,
    ProfileScreen,
    ScreenRow,
    ScreenRowGroup,
    StreakMap,
  ],
  importsByPath: { 'touchmade/edit-profile-screen': { EditProfileScreen } },
  isScreen: true,
  start: (
    <EditProfileScreen
      defaultProfile={copy.profile}
      person={describePerson(copy.profile.name, noa)}
      onBack={exampleApp.opensAnotherScreen}
      onCheckUserName={findTaken}
      onChoosePicture={exampleApp.opensAnotherScreen}
      onSave={refuseUserName}
    />
  ),
  kinds: {
    onSave: { type: 'examples', examples: listAnswers(refuseUserName) },
    onCheckUserName: {
      type: 'examples',
      examples: {
        [copy.checkTaken]: findTaken,
        [copy.checkFree]: findFree,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    aboutLength: { type: 'number', least: 40, most: 300, step: 10 },
    onChoosePicture: opensScreen,
    onBack: opensScreen,
  },
  dataTypes: { person: 'DrawnPerson' },
})
