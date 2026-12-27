import { Avatar, type AvatarDrawingFamily } from 'base-native/avatar'
import { design } from 'base-native/design'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/avatar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Person {
  name: string
  role: string
}

interface DrawingChoice {
  family: AvatarDrawingFamily
  word: string
}

const DRAWING_CHOICES: DrawingChoice[] = [
  { family: 'characters', word: copy.showcaseCharacters },
  { family: 'animals', word: copy.showcaseAnimals },
  { family: 'forms', word: copy.showcaseForms },
  { family: 'worlds', word: copy.showcaseWorlds },
  { family: 'signals', word: copy.showcaseSignals },
]

export function AvatarShowcase() {
  const [chosenName, setChosenName] = useState('Maya Levin')
  const [drawing, setDrawing] = useState<AvatarDrawingFamily>('characters')

  const chosenPerson = copy.showcasePeople.find(function isChosen(person) {
    return person.name == chosenName
  })

  function chooseDrawing(chosenFamily: string) {
    const choice = DRAWING_CHOICES.find(function isChosen(drawingChoice) {
      return drawingChoice.family == chosenFamily
    })

    if (choice != null) {
      setDrawing(choice.family)
    }
  }

  function showPerson(person: Person) {
    const isChosen = person.name == chosenName

    return (
      <Pressable
        accessibilityLabel={person.name}
        accessibilityRole="button"
        aria-selected={isChosen}
        key={person.name}
        onPress={function choosePerson() {
          setChosenName(person.name)
        }}
        style={[looks.person, isChosen && looks.chosenPerson]}
      >
        <Avatar
          drawing={drawing}
          entrance="none"
          name={person.name}
          size="lg"
        />
      </Pressable>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.profile}>
        <Avatar drawing={drawing} entrance="none" name={chosenName} size="xl" />

        <View style={looks.words}>
          <Text style={looks.name}>{chosenName}</Text>
          <Text style={looks.role}>{chosenPerson?.role}</Text>
        </View>
      </View>

      <View style={looks.people}>{copy.showcasePeople.map(showPerson)}</View>

      <View style={looks.choices}>
        <ToggleGroup
          entrance="none"
          onValueChange={chooseDrawing}
          size="sm"
          spacing={0}
          style={looks.families}
          type="single"
          value={drawing}
        >
          {DRAWING_CHOICES.map(function showChoice(choice) {
            return (
              <ToggleGroupItem
                key={choice.family}
                style={looks.choice}
                value={choice.family}
              >
                {choice.word}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  profile: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 8,
  },
  words: {
    alignItems: 'center',
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  role: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  people: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  person: {
    padding: 4,
    borderWidth: 2,
    borderColor: design.background,
    borderRadius: 26,
  },
  chosenPerson: {
    borderColor: design.foreground,
  },
  choices: {
    alignItems: 'center',
  },
  families: {
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 260,
  },
  choice: {
    paddingHorizontal: 10,
  },
})
