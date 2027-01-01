import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { ReturnItems, type ReturnPhoto } from 'touchmade/return-items'

import copy from '@/copy/return-items.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  answerForOne,
  bowl,
  card,
  changedMind,
  credit,
  damaged,
  glaze,
  longItem,
  mug,
  pickUp,
  print,
  reasons,
  returnDay,
  somethingElse,
  vase,
} from './return-items-order'

const hebrewLabels = {
  ...copy.hebrewWords,
  until: function writeUntil(day: string) {
    return copy.hebrewUntil.replace('{day}', day)
  },
  ended: function writeEnded(day: string) {
    return copy.hebrewEnded.replace('{day}', day)
  },
  howMany: function askHowMany(most: number) {
    return copy.hebrewHowMany.replace('{most}', String(most))
  },
  missing: function writeMissing(count: number) {
    return copy.hebrewMissing.replace('{count}', String(count))
  },
}

const uploadingPhoto: ReturnPhoto = {
  id: 'photo',
  itemId: bowl.id,
  name: copy.photoName,
  kind: 'image',
  byteCount: 1_258_291,
  progress: 60,
  status: 'uploading',
  statusLabel: copy.uploading,
}

const order = {
  currency: 'USD',
  locale: copy.locale,
  reasons,
  refunds: [card, credit],
  today: returnDay,
  onSend: leaveSendPress,
}

const twoMugs = answerForOne({
  itemId: mug.id,
  quantity: 2,
  reasonId: changedMind.id,
})

async function leaveSendPress() {}

function leavePhotoPress() {}

export function ReturnItemsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.askNote} title={copy.askTitle}>
        <ExampleCase api={copy.pickApi} name={copy.pickName} span="half">
          <ReturnItems {...order} items={[mug, bowl, vase, print, glaze]} />
        </ExampleCase>
        <ExampleCase api={copy.partApi} name={copy.partName} span="half">
          <ReturnItems {...order} defaultValue={twoMugs} items={[mug, bowl]} />
        </ExampleCase>
        <ExampleCase api={copy.noteApi} name={copy.noteName} span="half">
          <ReturnItems
            {...order}
            defaultValue={answerForOne({
              itemId: bowl.id,
              reasonId: somethingElse.id,
            })}
            items={[bowl]}
          />
        </ExampleCase>
        <ExampleCase api={copy.photosApi} name={copy.photosName} span="half">
          <ReturnItems
            {...order}
            defaultValue={answerForOne({
              itemId: bowl.id,
              reasonId: damaged.id,
            })}
            items={[bowl]}
            photos={[uploadingPhoto]}
            onAddPhoto={leavePhotoPress}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.moneyNote} title={copy.moneyTitle}>
        <ExampleCase api={copy.feeApi} name={copy.feeName} span="half">
          <ReturnItems
            {...order}
            defaultValue={{ ...twoMugs, refundId: pickUp.id }}
            items={[mug]}
            refunds={[card, pickUp]}
          />
        </ExampleCase>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <ReturnItems
            {...order}
            defaultValue={twoMugs}
            items={[mug]}
            refunds={[card]}
          />
        </ExampleCase>
        <ExampleCase api={copy.swapApi} name={copy.swapName} span="half">
          <ReturnItems
            {...order}
            defaultValue={twoMugs}
            items={[mug]}
            refunds={[]}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.otherNote} title={copy.otherTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <ReturnItems
                {...order}
                currency="ILS"
                defaultValue={{ ...twoMugs, refundId: credit.id }}
                items={hebrewItems}
                locale="he-IL"
                reasons={hebrewReasons}
                refunds={hebrewRefunds}
                words={hebrewLabels}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <ReturnItems
            {...order}
            defaultValue={answerForOne({
              itemId: longItem.id,
              quantity: 100,
              reasonId: changedMind.id,
            })}
            items={[longItem]}
          />
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <ReturnItems {...order} items={[]} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const hebrewItems = [
  { id: mug.id, title: copy.hebrewTitles.mug, price: 9900, quantity: 4 },
  {
    id: vase.id,
    title: copy.hebrewTitles.vase,
    price: 14900,
    returnUntil: new Date(2027, 1, 28),
  },
]
const hebrewReasons = [
  { id: changedMind.id, label: copy.hebrewReasons.changed },
  { id: 'size', label: copy.hebrewReasons.size },
]
const hebrewRefunds = [
  { id: card.id, title: copy.hebrewRefunds.card },
  { id: credit.id, title: copy.hebrewRefunds.credit, bonusPercent: 10 },
]

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
