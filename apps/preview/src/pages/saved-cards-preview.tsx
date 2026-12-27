import { DirectionProvider } from 'base-native/direction'
import { SavedCards } from 'base-native/saved-cards'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/saved-cards.json'
import { exampleApp } from '@/docs/example-app'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function SavedCardsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.chooseNote} title={copy.chooseTitle}>
        <SampleCase api={copy.cardsApi} name={copy.cardsName} span="half">
          <SavedCards
            cards={[dailyCard, workCard, oldCard]}
            defaultValue={workCard.id}
            today={walletDay}
            onAddPress={exampleApp.opensAnotherScreen}
            onRemove={exampleApp.saysYes}
            onRenewPress={exampleApp.opensAnotherScreen}
          />
        </SampleCase>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={looks.wide}>
            <DirectionProvider direction="rtl">
              <SavedCards
                cards={[dailyCard, workCard, oldCard]}
                defaultValue={dailyCard.id}
                label={copy.hebrewLabel}
                labels={hebrewLabels}
                today={walletDay}
                onAddPress={exampleApp.opensAnotherScreen}
                onRemove={exampleApp.saysYes}
                onRenewPress={exampleApp.opensAnotherScreen}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
        <SampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <SavedCards
            cards={[dailyCard, freshCard]}
            defaultValue={freshCard.id}
            today={walletDay}
          />
        </SampleCase>
        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <SavedCards
            cards={[]}
            today={walletDay}
            onAddPress={exampleApp.opensAnotherScreen}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
