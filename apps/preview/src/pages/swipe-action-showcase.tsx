import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { SwipeAction, type SwipeRest } from 'base-native/swipe-action'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/swipe-action.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Memo {
  title: string
  detail: string
}

export function SwipeActionShowcase() {
  const [memos, setMemos] = useState<readonly Memo[]>(copy.showcaseMemos)
  const [pinnedTitle, setPinnedTitle] = useState('')
  const isChanged =
    memos.length < copy.showcaseMemos.length || pinnedTitle != ''

  function restoreMemos() {
    setMemos(copy.showcaseMemos)
    setPinnedTitle('')
  }

  function showMemo(memo: Memo, position: number) {
    function runButton(buttonName: string) {
      if (buttonName == 'pin') {
        setPinnedTitle(memo.title)
        return
      }

      setMemos(
        memos.filter(function isOtherMemo(other) {
          return other.title != memo.title
        }),
      )
    }

    let detail = memo.detail

    if (memo.title == pinnedTitle) {
      detail = `${copy.showcasePinned} · ${memo.detail}`
    }

    return (
      <SwipeAction
        defaultRest={pickStartingRest(position)}
        description={detail}
        entrance="none"
        key={memo.title}
        leadingButtons={[{ name: 'pin', label: copy.pin }]}
        onButtonPress={runButton}
        title={memo.title}
        trailingButtons={[
          { name: 'delete', label: copy.delete, variant: 'destructive' },
        ]}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.hint}>{copy.showcaseHint}</Text>

        {isChanged && (
          <View style={looks.undo}>
            <Button
              label={copy.showcaseRestore}
              onPress={restoreMemos}
              size="sm"
              variant="ghost"
            />
          </View>
        )}
      </View>

      <View style={looks.list}>{memos.map(showMemo)}</View>
    </ShowcaseSheet>
  )
}

// The first line starts open, so the page shows what a swipe reveals.
function pickStartingRest(position: number): SwipeRest {
  if (position == 0) {
    return 'trailing'
  }

  return 'shut'
}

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
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  // Holds three lines, so deleting does not move the sheet.
  list: {
    minHeight: 217,
    gap: 8,
  },
  // Beside the title and out of flow, so it needs no room of its own.
  undo: {
    position: 'absolute',
    top: -4,
    end: 0,
  },
})
