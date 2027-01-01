import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { StreakMap } from 'touchmade/streak-map'
import copy from '@/copy/profile-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const noaProfile = giveFace(copy.person)

export const profileScreenPlayground = createPlayground({
  control: ProfileScreen,
  apiRows: copy.api,
  otherKitParts: [...settingsKitParts, EditProfileScreen, StreakMap],
  importsByPath: {
    'touchmade/profile-screen': { ProfileScreen },
    'touchmade/screen-row': { ScreenRow, ScreenRowGroup },
  },
  isScreen: true,
  start: (
    <ProfileScreen
      numbers={copy.numbers}
      person={noaProfile}
      sections={[
        {
          id: 'firings',
          title: 'Latest firings',
          children: (
            <ScreenRowGroup>
              <ScreenRow
                line="9 pieces, 1 cracked"
                title="Celadon bowls"
                value="Friday"
              />
              <ScreenRow
                line="The lid fits"
                title="Teapot, third try"
                value="4 June"
              />
              <ScreenRow line="12 glazes" title="Test tiles" value="28 May" />
              <ScreenRow
                line="Four of them, for my sister"
                title="Breakfast cups"
                value="20 May"
              />
              <ScreenRow
                line="First try with salt"
                title="Tall vase"
                value="11 May"
              />
            </ScreenRowGroup>
          ),
        },
      ]}
      onBack={exampleApp.opensAnotherScreen}
      onEdit={exampleApp.opensAnotherScreen}
      onShare={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    person: {
      type: 'examples',
      examples: {
        [copy.person.name]: noaProfile,
        [copy.newPerson.name]: copy.newPerson,
        [copy.longName]: { ...copy.otherPerson, name: copy.longName },
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onEdit: opensScreen,
    onShare: opensScreen,
    onBack: opensScreen,
  },
  dataTypes: { person: 'ProfilePerson' },
})
