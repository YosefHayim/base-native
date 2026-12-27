import { ProfileScreen } from 'base-native/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'base-native/screen-row'

import copy from '@/copy/profile-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const profileScreenPlayground = createPlayground({
  control: ProfileScreen,
  apiRows: copy.api,
  importsByPath: {
    'base-native/profile-screen': { ProfileScreen },
    'base-native/screen-row': { ScreenRow, ScreenRowGroup },
  },
  isScreen: true,
  start: (
    <ProfileScreen
      numbers={copy.numbers}
      person={copy.person}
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
        [copy.person.name]: copy.person,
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
})
