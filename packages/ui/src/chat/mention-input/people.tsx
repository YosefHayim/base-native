import { type RefObject, useEffect, useRef } from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import type { MentionPerson } from './rules'

interface PeopleListProps {
  people: readonly MentionPerson[]
  activePlace: number
  label: string
  side: 'top' | 'bottom'
  frameRef: RefObject<ViewInstance | null>
  fieldRef: RefObject<TextInputInstance | null>
  readRowId: (personId: string) => string
  onChoose: (person: MentionPerson) => void
  onClose: () => void
}

export function PeopleList({
  people,
  activePlace,
  label,
  side,
  frameRef,
  fieldRef,
  readRowId,
  onChoose,
  onClose,
}: PeopleListProps) {
  const styles = useStyles(createStyles)
  const { rows } = useStyles(describePanelLooks)
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ScrollViewInstance>(null)

  useEffect(
    function keepActiveInSight() {
      const top = (activePlace - ROWS_ABOVE_ACTIVE) * ROW_HEIGHT

      scroller.current?.scrollTo({
        y: Math.max(top, 0),
        animated: isMotionReduced == false,
      })
    },
    [activePlace, isMotionReduced],
  )

  // The field walks through the list with its own keys, so the panel has none.
  return (
    <FloatingPanel
      anchorRef={frameRef}
      canShrink
      fieldRef={fieldRef}
      isAsWideAsAnchor
      isOpen
      isPageAlive
      label={label}
      onClose={onClose}
      role="listbox"
      side={side}
    >
      <ScrollView
        contentContainerStyle={rows}
        keyboardShouldPersistTaps="handled"
        ref={scroller}
        style={styles.scroller}
      >
        {people.map(function showPerson(person, place) {
          return (
            <PersonRow
              id={readRowId(person.id)}
              isActive={place == activePlace}
              key={person.id}
              onChoose={onChoose}
              person={person}
            />
          )
        })}
      </ScrollView>
    </FloatingPanel>
  )
}

interface PersonRowProps {
  id: string
  person: MentionPerson
  isActive: boolean
  onChoose: (person: MentionPerson) => void
}

function PersonRow({ id, person, isActive, onChoose }: PersonRowProps) {
  const styles = useStyles(createStyles)
  const panel = useStyles(describePanelLooks)

  function handlePress() {
    onChoose(person)
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [
      panel.row,
      styles.personRow,
      (isActive || pressed) && panel.rowPointed,
      isActive && panel.rowMarked,
    ]
  }

  const webEvents = { onMouseDown: keepFocusInField }

  return (
    <Pressable
      aria-selected={isActive}
      id={id}
      onPress={handlePress}
      role="option"
      style={pickRowLook}
      tabIndex={-1}
      {...(Platform.OS == 'web' && webEvents)}
    >
      <View aria-hidden={true}>
        <Avatar
          blinks={false}
          entrance="none"
          name={person.name}
          person={person.person}
          size="sm"
        >
          {person.photo != null && <AvatarImage src={person.photo} />}
        </Avatar>
      </View>
      <Text
        numberOfLines={1}
        style={[panel.words, panel.wordsChosen, styles.name]}
      >
        {person.name}
      </Text>
      {person.note != null && (
        <Text numberOfLines={1} style={styles.note}>
          {person.note}
        </Text>
      )}
    </Pressable>
  )
}

interface MousePress {
  preventDefault: () => void
}

// A press with the mouse would take the cursor out of the field.
function keepFocusInField(press: MousePress) {
  press.preventDefault()
}

// Higher than other rows also for a mouse, because of the picture.
const ROW_HEIGHT = 44
const ROWS_ABOVE_ACTIVE = 2

// Four people and half of the next, so it is clear that there are more.
const MOST_ROWS = 4.5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scroller: {
      maxHeight: ROW_HEIGHT * MOST_ROWS + design.captionGap,
    },
    personRow: {
      height: ROW_HEIGHT,
    },
    name: {
      flexShrink: 0,
      maxWidth: '65%',
    },
    note: {
      flexShrink: 1,
      minWidth: 0,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
