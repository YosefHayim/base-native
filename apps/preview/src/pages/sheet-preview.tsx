import { Button } from 'base-native/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from 'base-native/sheet'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const TRIGGER_BORDER_WIDTH = 1
const NO_ENTRANCE = 'none' as const

interface ClauseChoice {
  id: string
  label: string
}

interface ClausePressProps {
  label: string
}

interface AppliedNoteProps {
  note: string | null
}

const clauseChoices: readonly ClauseChoice[] = [
  { id: 'open', label: copy.clauseOpen },
  { id: 'mine', label: copy.clauseMine },
  { id: 'due', label: copy.clauseDue },
]

function pickClauseLook(isChosen: boolean) {
  const isWaiting = isChosen == false

  if (isWaiting) {
    return looks.clause
  }

  return [looks.clause, looks.clauseChosen]
}

function ClausePress({ label }: ClausePressProps) {
  const [isChosen, setIsChosen] = useState(false)

  function handleClausePress() {
    const nextChosen = isChosen == false

    setIsChosen(nextChosen)
  }

  const clauseLook = pickClauseLook(isChosen)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={handleClausePress}
      style={clauseLook}
    >
      <Text style={looks.clauseLabel}>{label}</Text>
    </Pressable>
  )
}

function showClause(clause: ClauseChoice) {
  return <ClausePress key={clause.id} label={clause.label} />
}

function AppliedNote({ note }: AppliedNoteProps) {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  return <Text style={looks.applied}>{note}</Text>
}

export function SheetPreview() {
  const [appliedNote, setAppliedNote] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function handleApplyPress() {
    setAppliedNote(copy.filtersApplied)
    setIsOpen(false)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.panelNote} title={copy.panelTitle}>
        <SampleCase api={copy.filtersApi} name={copy.filtersName} span="third">
          <Sheet
            entrance={NO_ENTRANCE}
            onOpenChange={handleOpenChange}
            open={isOpen}
          >
            <SheetTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.trigger}</Text>
            </SheetTrigger>

            <SheetContent>
              <SheetHeader style={looks.header}>
                <SheetTitle>{copy.filtersTitle}</SheetTitle>
                <SheetDescription>{copy.filtersDescription}</SheetDescription>
              </SheetHeader>

              <View style={looks.clauses}>{clauseChoices.map(showClause)}</View>

              <AppliedNote note={appliedNote} />

              <Button
                entrance={NO_ENTRANCE}
                label={copy.apply}
                onPress={handleApplyPress}
              />
            </SheetContent>
          </Sheet>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: TRIGGER_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  header: {
    paddingEnd: theme.controlHeight,
  },
  clauses: {
    gap: theme.actionGap,
  },
  clause: {
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: TRIGGER_BORDER_WIDTH,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.buttonPaddingExtraSmall,
  },
  clauseChosen: {
    backgroundColor: theme.secondary,
  },
  clauseLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  applied: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
