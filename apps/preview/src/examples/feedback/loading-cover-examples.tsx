import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { LoadingCover } from 'touchmade/loading-cover'

import copy from '@/copy/loading-cover.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface SalesCardProps {
  answerMilliseconds: number
}

function SalesCard({ answerMilliseconds }: SalesCardProps) {
  const [isCounting, setIsCounting] = useState(false)
  const [amount, setAmount] = useState(copy.sampleAmount)

  useEffect(
    function answerAfterAMoment() {
      if (isCounting == false) {
        return
      }

      const answerTimer = setTimeout(function showSales() {
        setAmount(pickNextAmount(amount))
        setIsCounting(false)
      }, answerMilliseconds)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [amount, answerMilliseconds, isCounting],
  )

  function countSales() {
    setIsCounting(true)
  }

  return (
    <LoadingCover
      busy={isCounting}
      label={copy.sampleLabel}
      style={styles.wide}
    >
      <View style={styles.card}>
        <View style={styles.words}>
          <Text style={styles.line}>{copy.sampleTitle}</Text>
          <Text style={styles.amount}>{amount}</Text>
          <Text style={styles.line}>{copy.sampleLine}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.sampleRefresh}
          size="sm"
          variant="outline"
          onPress={countSales}
        />
      </View>
    </LoadingCover>
  )
}

function pickNextAmount(amount: string) {
  if (amount == copy.sampleAmount) {
    return copy.sampleNewAmount
  }

  return copy.sampleAmount
}

export function LoadingCoverExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <SalesCard answerMilliseconds={2000} />
        </ExampleCase>

        <ExampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <SalesCard answerMilliseconds={200} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <LoadingCover busy={true} label={copy.rowLabel} style={styles.wide}>
            <View style={styles.row}>
              <Text style={styles.rowWords}>{copy.rowWords}</Text>
            </View>
          </LoadingCover>
        </ExampleCase>

        <ExampleCase api={copy.roundApi} name={copy.roundName} span="half">
          <LoadingCover busy={true} label={copy.roundLabel}>
            <View style={styles.picture}>
              <Avatar entrance="none" name={copy.roundPerson} size="xl" />
            </View>
          </LoadingCover>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
    maxWidth: 300,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    borderCurve: 'continuous',
  },
  words: {
    gap: 4,
  },
  amount: {
    color: design.foreground,
    fontSize: 26,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  row: {
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
  rowWords: {
    color: design.foreground,
    fontSize: 14,
  },
  // As wide as the words of the cover, which is wider than the picture.
  picture: {
    alignItems: 'center',
    width: 170,
  },
})
