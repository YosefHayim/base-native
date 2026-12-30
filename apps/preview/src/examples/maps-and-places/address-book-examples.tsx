import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { AddressBook } from 'touchmade/address-book'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/address-book.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'

import {
  cabin,
  hebrewHome,
  home,
  longAddress,
  office,
  parents,
} from './address-book-places'

const hebrewLabels = {
  ...copy.hebrewWords,
  removed: function writeRemoved(name: string) {
    return copy.hebrewRemoved.replace('{name}', name)
  },
  nextDefault: function writeNextDefault(name: string) {
    return copy.hebrewNextDefault.replace('{name}', name)
  },
  moreFor: function writeMore(name: string) {
    return copy.hebrewMore.replace('{name}', name)
  },
}

export function AddressBookExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.chooseNote} title={copy.chooseTitle}>
        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <FullAddressBook />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <AddressBook
                addresses={[hebrewHome, office]}
                defaultValue={hebrewHome.id}
                label={copy.hebrewLabel}
                words={hebrewLabels}
                onAddPress={exampleApp.opensAnotherScreen}
                onEditPress={exampleApp.opensAnotherScreen}
                onRemove={exampleApp.saysYes}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.blockedApi} name={copy.blockedName} span="half">
          <AddressBook
            addresses={[parents, cabin]}
            defaultValue={parents.id}
            onEditPress={exampleApp.opensAnotherScreen}
          />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <AddressBook
            addresses={[longAddress]}
            defaultValue={longAddress.id}
            onEditPress={exampleApp.opensAnotherScreen}
            onRemove={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <AddressBook addresses={[home, parents]} defaultValue={parents.id} />
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <AddressBook
            addresses={[]}
            onAddPress={exampleApp.opensAnotherScreen}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function FullAddressBook() {
  const [defaultId, setDefaultId] = useState<string | null>(home.id)

  return (
    <AddressBook
      addresses={[home, office, parents]}
      defaultAddressId={defaultId}
      defaultValue={office.id}
      onAddPress={exampleApp.opensAnotherScreen}
      onDefaultAddressChange={setDefaultId}
      onEditPress={exampleApp.opensAnotherScreen}
      onRemove={exampleApp.saysYes}
    />
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
