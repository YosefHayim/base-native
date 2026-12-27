import { Checkbox } from 'base-native/checkbox'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/checkbox.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ChoreProps {
  chore: string
  isDone: boolean
  onToggle: (chore: string) => void
}

export function CheckboxShowcase() {
  const [doneChores, setDoneChores] = useState<readonly string[]>([
    copy.showcaseKeys,
  ])

  const isAllDone = doneChores.length == copy.showcaseChores.length
  const allState = readAllState(doneChores.length, copy.showcaseChores.length)

  function handleAllToggle() {
    if (isAllDone) {
      setDoneChores([])
      return
    }

    setDoneChores(copy.showcaseChores)
  }

  function handleChoreToggle(chore: string) {
    if (doneChores.includes(chore)) {
      const otherChores = doneChores.filter(function isAnotherChore(done) {
        return done != chore
      })

      setDoneChores(otherChores)
      return
    }

    setDoneChores([...doneChores, chore])
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {doneChores.length} {copy.showcaseOf} {copy.showcaseChores.length}{' '}
          {copy.showcaseDone}
        </Text>
      </View>

      <View style={looks.list}>
        <View style={[looks.chore, looks.allRow]}>
          <Checkbox
            checked={allState}
            entrance="none"
            label={copy.showcaseAll}
            onCheckedChange={handleAllToggle}
          >
            {readAllMark(isAllDone)}
          </Checkbox>
          <Text style={looks.allLabel}>{copy.showcaseAll}</Text>
        </View>

        {copy.showcaseChores.map(function showChore(chore) {
          return (
            <Chore
              key={chore}
              chore={chore}
              isDone={doneChores.includes(chore)}
              onToggle={handleChoreToggle}
            />
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

function readAllMark(isAllDone: boolean) {
  if (isAllDone) {
    return copy.checkedMark
  }

  return copy.mixedMark
}

function Chore({ chore, isDone, onToggle }: ChoreProps) {
  function handleToggle() {
    onToggle(chore)
  }

  return (
    <View style={looks.chore}>
      <Checkbox
        checked={isDone}
        entrance="none"
        label={chore}
        onCheckedChange={handleToggle}
      >
        {copy.checkedMark}
      </Checkbox>
      <Text style={looks.label}>{chore}</Text>
    </View>
  )
}

function readAllState(doneCount: number, choreCount: number) {
  if (doneCount == 0) {
    return false
  }

  if (doneCount == choreCount) {
    return true
  }

  return 'indeterminate'
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  list: {
    gap: 14,
  },
  chore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  allRow: {
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  allLabel: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  label: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
})
