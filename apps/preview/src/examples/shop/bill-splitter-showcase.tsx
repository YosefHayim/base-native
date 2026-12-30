import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { type BillShares, BillSplitter } from 'touchmade/bill-splitter'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'

import copy from '@/copy/bill-splitter.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

      <View style={styles.list}>
        {diners.map(function showDiner(diner, dinerIndex) {
          const share = shares[diner.id] ?? 0

          return (
            <View
              key={diner.id}
              style={[styles.row, dinerIndex > 0 && styles.laterRow]}
            >
              <View style={styles.diner}>
                <Text style={styles.name}>{diner.name}</Text>
                <Text numberOfLines={1} style={styles.line}>
                  {diner.dish}
                </Text>
              </View>
              <Text style={styles.amount}>{writeAmount(share)}</Text>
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
      <View accessibilityLiveRegion="polite" style={styles.asked}>
        <Text style={[styles.line, styles.askedLine]}>
          {copy.showcaseAsked}
        </Text>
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
    <View style={styles.asked}>
      <Text style={[styles.line, styles.askedLine]}>{copy.showcaseHint}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 2,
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
