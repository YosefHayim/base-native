import { useEffect, useRef } from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Avatar, AvatarImage } from './avatar'
import { Entrance } from './entrance'
import type { MentionPerson } from './mention-input-rules'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

interface PeopleListProps {
  people: readonly MentionPerson[]
  activePlace: number
  label: string
  side: 'top' | 'bottom'
  readRowId: (personId: string) => string
  onChoose: (person: MentionPerson) => void
}

export function PeopleList({
  people,
  activePlace,
  label,
  side,
  readRowId,
  onChoose,
}: PeopleListProps) {
  const looks = useLooks(describeLooks)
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

  // React Native's types know no listbox. A browser needs it around the options.
  let listRole: object = { role: 'list' }

  if (Platform.OS == 'web') {
    listRole = { role: 'listbox' }
  }

  return (
    <Entrance
      preset="fade"
      style={[
        looks.panel,
        side == 'top' && looks.above,
        side == 'bottom' && looks.below,
      ]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        ref={scroller}
        style={looks.scroller}
      >
        <View accessibilityLabel={label} {...listRole} style={looks.rows}>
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
        </View>
      </ScrollView>
    </Entrance>
  )
}

interface PersonRowProps {
  id: string
  person: MentionPerson
  isActive: boolean
  onChoose: (person: MentionPerson) => void
}

function PersonRow({ id, person, isActive, onChoose }: PersonRowProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    onChoose(person)
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, (isActive || pressed) && looks.activeRow]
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
        <Avatar blinks={false} entrance="none" name={person.name} size="sm">
          {person.photo != null && <AvatarImage src={person.photo} />}
        </Avatar>
      </View>
      <Text numberOfLines={1} style={looks.name}>
        {person.name}
      </Text>
      {person.note != null && (
        <Text numberOfLines={1} style={looks.note}>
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

const ROW_HEIGHT = 44
const ROWS_ABOVE_ACTIVE = 2

// Four people and half of the next, so it is clear that there are more.
const MOST_ROWS = 4.5
const PANEL_PADDING = 4

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    panel: {
      position: 'absolute',
      start: 0,
      end: 0,
      zIndex: 10,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: theme.card,
      boxShadow: theme.panelShadow,
    },
    above: {
      bottom: '100%',
      marginBottom: theme.actionGap,
    },
    below: {
      top: '100%',
      marginTop: theme.actionGap,
    },
    scroller: {
      maxHeight: ROW_HEIGHT * MOST_ROWS + PANEL_PADDING,
    },
    rows: {
      padding: PANEL_PADDING,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 8,
      borderRadius: theme.radiusPanel - PANEL_PADDING,
      borderCurve: 'continuous',
    },
    activeRow: {
      backgroundColor: theme.secondary,
    },
    name: {
      flexShrink: 0,
      maxWidth: '65%',
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '500',
    },
    note: {
      flexShrink: 1,
      minWidth: 0,
      color: theme.mutedForeground,
      fontSize: 13,
    },
  })

  return looks
}

prepareLooks(describeLooks)
