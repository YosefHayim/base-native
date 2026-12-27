import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'
import { MorphButton, type MorphButtonItem } from 'touchmade/morph-button'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/morph-button.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const words = copy.showcase

type Thing = (typeof words.things)[number]

interface ThingRowProps {
  thing: Thing
  onToggle: (thingId: string) => void
}

export function MorphButtonShowcase() {
  const [things, setThings] = useState(words.things)
  const [newName, setNewName] = useState('')
  const typedName = newName.trim()
  const packedCount = things.filter(isPacked).length
  const isAllPacked = things.length > 0 && packedCount == things.length
  let packLabel = words.packAll

  if (isAllPacked) {
    packLabel = words.unpackAll
  }

  function toggleThing(thingId: string) {
    setThings(
      things.map(function toggleOne(thing) {
        if (thing.id != thingId) {
          return thing
        }

        return { ...thing, isPacked: thing.isPacked == false }
      }),
    )
  }

  function sortThings() {
    const sortedThings = [...things].sort(function compareNames(one, other) {
      return one.name.localeCompare(other.name)
    })

    setThings(sortedThings)
  }

  function packAll() {
    setThings(
      things.map(function packOne(thing) {
        return { ...thing, isPacked: isAllPacked == false }
      }),
    )
  }

  function addThing() {
    const id = `added-${things.length}-${typedName}`

    setThings([...things, { id, name: typedName, isPacked: false }])
    setNewName('')
  }

  function emptyList() {
    setThings([])
  }

  function startOver() {
    setThings(words.things)
  }

  const listActions: MorphButtonItem[] = [
    { id: 'sort', label: words.sort, icon: 'list', onPress: sortThings },
    {
      id: 'pack',
      label: packLabel,
      icon: 'check-circle',
      onPress: packAll,
    },
  ]

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <View style={looks.titles}>
          <Text style={looks.title}>{words.title}</Text>
          <Text aria-live="polite" style={looks.quiet}>
            {`${words.line} · ${packedCount}/${things.length} ${words.packed}`}
          </Text>
        </View>

        <MorphButton
          align="end"
          entrance="none"
          icon="ellipsis"
          items={listActions}
          label={words.options}
          layout="icon"
          panelWidth={230}
          size="lg"
          variant="secondary"
        />
      </View>

      <View accessibilityLabel={words.list} role="list" style={looks.list}>
        {things.map(function showThing(thing) {
          return (
            <ThingRow key={thing.id} onToggle={toggleThing} thing={thing} />
          )
        })}

        {things.length == 0 && (
          <View style={looks.empty}>
            <Text style={looks.quiet}>{words.empty}</Text>
            <Button
              entrance="none"
              label={words.again}
              onPress={startOver}
              size="sm"
              variant="outline"
            />
          </View>
        )}
      </View>

      <View style={looks.buttons}>
        <MorphButton
          confirmDisabled={typedName == ''}
          confirmLabel={words.addConfirm}
          entrance="none"
          icon="plus"
          label={words.add}
          onConfirm={addThing}
          size="lg"
        >
          <TextField
            entrance="none"
            label={words.addField}
            onChangeText={setNewName}
            placeholder={words.addPlaceholder}
            value={newName}
          />
        </MorphButton>

        <MorphButton
          align="end"
          confirmLabel={words.clearConfirm}
          description={words.clearLine.replace(
            '{count}',
            String(things.length),
          )}
          disabled={things.length == 0}
          entrance="none"
          icon="delete"
          label={words.clear}
          layout="icon"
          onConfirm={emptyList}
          size="lg"
          variant="destructive"
        />
      </View>
    </ShowcaseSheet>
  )
}

function ThingRow({ thing, onToggle }: ThingRowProps) {
  function toggle() {
    onToggle(thing.id)
  }

  return (
    <View role="listitem" style={looks.row}>
      <Checkbox
        checked={thing.isPacked}
        entrance="none"
        label={thing.name}
        onCheckedChange={toggle}
      />
      <Text
        aria-hidden={true}
        onPress={toggle}
        style={[looks.thing, thing.isPacked && looks.packedThing]}
      >
        {thing.name}
      </Text>
    </View>
  )
}

function isPacked(thing: Thing) {
  return thing.isPacked
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titles: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  list: {
    minHeight: 190,
  },
  row: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  thing: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
    paddingVertical: 12,
  },
  packedThing: {
    color: design.mutedForeground,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
})
