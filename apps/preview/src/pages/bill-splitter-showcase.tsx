import { type BillShares, BillSplitter } from 'base-native/bill-splitter'
import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/bill-splitter.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const diners = copy.showcaseDiners
const total = copy.showcaseTotal

export function BillSplitterShowcase() {
  const [shares, setShares] = useState<BillShares>(copy.showcaseShares)
  const [isAsked, setIsAsked] = useState(false)

  const { you: ownShare = 0 } = shares
  const othersAmount = writeAmount(total - ownShare)

  function askTheOthers() {
    setIsAsked(true)
  }

  function changeTheSplit() {
    setIsAsked(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <BillSplitter
        disabled={isAsked}
        label={copy.showcaseLabel}
        numberEffect="slide"
        onValueChange={setShares}
        people={diners}
        total={total}
        value={shares}
      />

      <View style={looks.list}>
        {diners.map(function showDiner(diner, dinerIndex) {
          const share = shares[diner.id] ?? 0

          return (
            <View
              key={diner.id}
              style={[looks.row, dinerIndex > 0 && looks.laterRow]}
            >
              <View style={looks.diner}>
                <Text style={looks.name}>{diner.name}</Text>
                <Text numberOfLines={1} style={looks.line}>
                  {diner.dish}
                </Text>
              </View>
              <Text style={looks.amount}>{writeAmount(share)}</Text>
            </View>
          )
        })}
      </View>

      <CrossFade name={String(isAsked)}>
        <AskButton
          isAsked={isAsked}
          othersAmount={othersAmount}
          onAsk={askTheOthers}
          onChange={changeTheSplit}
        />
      </CrossFade>
    </ShowcaseSheet>
  )
}

interface AskButtonProps {
  isAsked: boolean
  othersAmount: string
  onAsk: () => void
  onChange: () => void
}

function AskButton({ isAsked, othersAmount, onAsk, onChange }: AskButtonProps) {
  if (isAsked) {
    return (
      <View accessibilityLiveRegion="polite" style={looks.asked}>
        <Text style={[looks.line, looks.askedLine]}>{copy.showcaseAsked}</Text>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={onChange}
          variant="outline"
        />
      </View>
    )
  }

  return (
    <View style={looks.asked}>
      <Text style={[looks.line, looks.askedLine]}>{copy.showcaseHint}</Text>
      <Button
        entrance="none"
        label={`${copy.showcaseAsk} ${othersAmount}`}
        onPress={onAsk}
      />
    </View>
  )
}

function writeAmount(cents: number) {
  return (cents / 100).toFixed(2)
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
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
    lineHeight: 18,
  },
  list: {
    marginVertical: -8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  laterRow: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  diner: {
    flex: 1,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
  },
  amount: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  asked: {
    gap: 12,
  },
  askedLine: {
    textAlign: 'center',
  },
})
