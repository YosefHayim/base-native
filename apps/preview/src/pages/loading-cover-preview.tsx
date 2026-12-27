import { Avatar } from 'base-native/avatar'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { LoadingCover } from 'base-native/loading-cover'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/loading-cover.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <LoadingCover busy={isCounting} label={copy.sampleLabel} style={looks.wide}>
      <View style={looks.card}>
        <View style={looks.words}>
          <Text style={looks.line}>{copy.sampleTitle}</Text>
          <Text style={looks.amount}>{amount}</Text>
          <Text style={looks.line}>{copy.sampleLine}</Text>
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

export function LoadingCoverPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <SalesCard answerMilliseconds={2000} />
        </SampleCase>

        <SampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <SalesCard answerMilliseconds={200} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <LoadingCover busy={true} label={copy.rowLabel} style={looks.wide}>
            <View style={looks.row}>
              <Text style={looks.rowWords}>{copy.rowWords}</Text>
            </View>
          </LoadingCover>
        </SampleCase>

        <SampleCase api={copy.roundApi} name={copy.roundName} span="half">
          <LoadingCover busy={true} label={copy.roundLabel}>
            <View style={looks.picture}>
              <Avatar entrance="none" name={copy.roundPerson} size="xl" />
            </View>
          </LoadingCover>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
