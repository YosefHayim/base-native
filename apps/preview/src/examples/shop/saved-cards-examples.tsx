import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { SavedCards } from 'touchmade/saved-cards'

import copy from '@/copy/saved-cards.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'

import {
  dailyCard,
  freshCard,
  oldCard,
  walletDay,
  workCard,
} from './saved-cards-wallet'

const hebrewLabels = {
  ...copy.hebrewWords,
  endingIn: function writeEnding(lastDigits: string) {
    return `${copy.hebrewEnding} ${lastDigits}`
  },
  expires: function writeExpires(expiry: string) {
    return `${copy.hebrewExpires} ${expiry}`
  },
  expiresSoon: function writeSoon(expiry: string) {
    return `${copy.hebrewSoon} ${expiry}`
  },
  expired: function writeExpired(expiry: string) {
    return `${copy.hebrewExpired} ${expiry}`
  },
  removed: function writeRemoved(card: string) {
    return `${copy.hebrewRemoved} ${card}`
  },
}

export function SavedCardsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.chooseNote} title={copy.chooseTitle}>
        <ExampleCase api={copy.cardsApi} name={copy.cardsName} span="half">
          <SavedCards
            cards={[dailyCard, workCard, oldCard]}
            defaultValue={workCard.id}
            today={walletDay}
            onAddPress={exampleApp.opensAnotherScreen}
            onRemove={exampleApp.saysYes}
            onRenewPress={exampleApp.opensAnotherScreen}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <SavedCards
                cards={[dailyCard, workCard, oldCard]}
                defaultValue={dailyCard.id}
                label={copy.hebrewLabel}
                words={hebrewLabels}
                today={walletDay}
                onAddPress={exampleApp.opensAnotherScreen}
                onRemove={exampleApp.saysYes}
                onRenewPress={exampleApp.opensAnotherScreen}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <SavedCards
            cards={[dailyCard, freshCard]}
            defaultValue={freshCard.id}
            today={walletDay}
          />
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <SavedCards
            cards={[]}
            today={walletDay}
            onAddPress={exampleApp.opensAnotherScreen}
          />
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
