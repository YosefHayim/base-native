import { StyleSheet, View } from 'react-native'
import { AccountSwitcher } from 'touchmade/account-switcher'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/account-switcher.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'

import {
  club,
  hebrewPersonal,
  hebrewStudio,
  longAccount,
  personal,
  studio,
  work,
} from './account-switcher-accounts'

const hebrewWords = {
  ...copy.hebrewWords,
  switchingTo: function writeSwitching(name: string) {
    return copy.hebrewSwitchingTo.replace('{name}', name)
  },
  notSwitched: function writeFailure(name: string) {
    return copy.hebrewNotSwitched.replace('{name}', name)
  },
  switchedTo: function writeOpened(name: string) {
    return copy.hebrewSwitchedTo.replace('{name}', name)
  },
  unreadElsewhere: function writeUnread(count: number) {
    return copy.hebrewUnread.replace('{count}', String(count))
  },
}

const signedOutStudio = { ...studio, signedOut: true }
const signedOutPersonal = { ...personal, signedOut: true }

export function AccountSwitcherExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.chooseNote} title={copy.chooseTitle}>
        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <AccountSwitcher
            accounts={[personal, studio, club]}
            defaultValue={personal.id}
            onAddPress={exampleApp.opensAnotherScreen}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.failsApi}
          line={copy.failsLine}
          name={copy.failsName}
          span="half"
        >
          <AccountSwitcher
            accounts={[personal, studio]}
            defaultValue={personal.id}
            onSwitch={exampleApp.losesConnection}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.signedOutApi}
          name={copy.signedOutName}
          span="half"
        >
          <AccountSwitcher
            accounts={[personal, signedOutStudio, club]}
            defaultValue={personal.id}
            onSignInPress={exampleApp.opensAnotherScreen}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.currentOutApi}
          name={copy.currentOutName}
          span="half"
        >
          <AccountSwitcher
            accounts={[signedOutPersonal, club]}
            defaultValue={personal.id}
            onSignInPress={exampleApp.opensAnotherScreen}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.fewNote} title={copy.fewTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <AccountSwitcher accounts={[personal]} defaultValue={personal.id} />
        </ExampleCase>
        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <AccountSwitcher
            accounts={[]}
            onAddPress={exampleApp.opensAnotherScreen}
          />
        </ExampleCase>
        <ExampleCase api={copy.goneApi} name={copy.goneName} span="half">
          <AccountSwitcher
            accounts={[studio, club]}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <AccountSwitcher
            accounts={[personal, club]}
            defaultValue={personal.id}
            disabled
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.sameApi} name={copy.sameName} span="half">
          <AccountSwitcher
            accounts={[personal, work]}
            defaultValue={work.id}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <AccountSwitcher
            accounts={[longAccount, { ...longAccount, id: 'long-too' }]}
            defaultValue={longAccount.id}
            onSwitch={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <AccountSwitcher
                accounts={[hebrewPersonal, hebrewStudio]}
                defaultValue={hebrewPersonal.id}
                words={hebrewWords}
                onAddPress={exampleApp.opensAnotherScreen}
                onSwitch={exampleApp.saysYes}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
