import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { NumberTicker } from 'base-native/number-ticker'
import { Progress } from 'base-native/progress'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/number-ticker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function NumberTickerShowcase() {
  const [raisedDollars, setRaisedDollars] = useState(FIRST_RAISED)
  const [giverCount, setGiverCount] = useState(FIRST_GIVERS)

  function startOver() {
    setRaisedDollars(FIRST_RAISED)
    setGiverCount(FIRST_GIVERS)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcasePlace}</Text>
      </View>

      <View style={looks.amount}>
        <NumberTicker format={writeDollars} size="lg" value={raisedDollars} />
        <Progress
          entrance="none"
          value={(raisedDollars / GOAL_DOLLARS) * 100}
        />

        <View style={looks.underBar}>
          <Text style={looks.line}>{copy.showcaseRaised}</Text>

          <View style={looks.givers}>
            <NumberTicker size="sm" value={giverCount} />
            <Text style={looks.line}>{copy.showcaseGiversLabel}</Text>
          </View>
        </View>
      </View>

      <View style={looks.gifts}>
        <Text style={looks.giveLabel}>{copy.showcaseGive}</Text>

        {copy.showcaseGifts.map(function showGift(gift) {
          function giveNow() {
            setRaisedDollars(raisedDollars + gift.amount)
            setGiverCount(giverCount + 1)
          }

          return (
            <View key={gift.label} style={looks.gift}>
              <Button
                entrance="none"
                label={gift.label}
                onPress={giveNow}
                variant="outline"
              />
            </View>
          )
        })}
      </View>

      <Button
        entrance="none"
        label={copy.showcaseRestart}
        onPress={startOver}
        size="sm"
        variant="ghost"
      />
    </ShowcaseSheet>
  )
}

function writeDollars(dollars: number): string {
  return `$${dollars.toLocaleString('en-US')}`
}

const FIRST_RAISED = 48250
const FIRST_GIVERS = 398
const GOAL_DOLLARS = 60000

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  amount: {
    gap: 12,
  },
  underBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  givers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  gifts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  giveLabel: {
    paddingEnd: 4,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  gift: {
    flexGrow: 1,
  },
})
