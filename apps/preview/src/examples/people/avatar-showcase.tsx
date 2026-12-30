import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Avatar, type AvatarDrawingFamily } from 'touchmade/avatar'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/avatar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Person {
  name: string
  role: string
}

interface DrawingChoice {
  family: AvatarDrawingFamily
  word: string
}

const DRAWING_CHOICES: DrawingChoice[] = [
  { family: 'people', word: copy.showcaseFaces },
  { family: 'animals', word: copy.showcaseAnimals },
  { family: 'forms', word: copy.showcaseForms },
  { family: 'worlds', word: copy.showcaseWorlds },
  { family: 'signals', word: copy.showcaseSignals },
]

export function AvatarShowcase() {
  const [chosenName, setChosenName] = useState('Maya Levin')
  const [drawing, setDrawing] = useState<AvatarDrawingFamily>('people')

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
        style={[styles.person, isChosen && styles.chosenPerson]}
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
      <View style={styles.profile}>
        <Avatar drawing={drawing} entrance="none" name={chosenName} size="xl" />

        <View style={styles.words}>
          <Text style={styles.name}>{chosenName}</Text>
          <Text style={styles.role}>{chosenPerson?.role}</Text>
        </View>
      </View>

      <View style={styles.people}>{copy.showcasePeople.map(showPerson)}</View>

      <View style={styles.choices}>
        <ToggleGroup
          entrance="none"
          onValueChange={chooseDrawing}
          size="sm"
          spacing={0}
          style={styles.families}
          type="single"
          value={drawing}
        >
          {DRAWING_CHOICES.map(function showChoice(choice) {
            return (
              <ToggleGroupItem
                key={choice.family}
                style={styles.choice}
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

const styles = StyleSheet.create({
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
