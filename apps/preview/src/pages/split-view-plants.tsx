import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { SplitView, useSplitView } from 'touchmade/split-view'
import { Text } from 'touchmade/text'

import copy from '@/copy/split-view.json'

type Plant = (typeof copy.plants)[number]

interface PlantsProps {
  defaultPlantId?: string
  defaultListWidth?: number
  style?: StyleProp<ViewStyle>
}

// A small app that works at every width: choose, water, go back.
export function Plants({
  defaultPlantId,
  defaultListWidth = 280,
  style,
}: PlantsProps) {
  const [chosenId, setChosenId] = useState(defaultPlantId)
  const [wateredIds, setWateredIds] = useState<readonly string[]>([])

  const chosenPlant = copy.plants.find(function isChosen({ id }) {
    return id == chosenId
  })

  function changeWatered(plantId: string) {
    if (wateredIds.includes(plantId)) {
      setWateredIds(
        wateredIds.filter(function isAnother(id) {
          return id != plantId
        }),
      )
      return
    }

    setWateredIds([...wateredIds, plantId])
  }

  return (
    <SplitView
      defaultListWidth={defaultListWidth}
      detail={
        chosenPlant != null && (
          <PlantDetail
            isWatered={wateredIds.includes(chosenPlant.id)}
            plant={chosenPlant}
            onWater={changeWatered}
          />
        )
      }
      entrance="none"
      list={
        <ScrollView contentContainerStyle={looks.list}>
          <Text accessibilityRole="header" style={looks.listTitle}>
            {copy.listTitle}
          </Text>
          {copy.plants.map(function showPlant(plant) {
            return (
              <PlantRow
                isChosen={plant.id == chosenId}
                isWatered={wateredIds.includes(plant.id)}
                key={plant.id}
                plant={plant}
                onChoose={setChosenId}
              />
            )
          })}
        </ScrollView>
      }
      listTitle={copy.listTitle}
      open={chosenPlant != null}
      style={style}
      onOpenChange={function forgetPlant() {
        setChosenId(undefined)
      }}
    />
  )
}

interface PlantRowProps {
  plant: Plant
  isChosen: boolean
  isWatered: boolean
  onChoose: (plantId: string) => void
}

function PlantRow({ plant, isChosen, isWatered, onChoose }: PlantRowProps) {
  // On a phone the list is gone by then, so nothing stays marked in it.
  const { isSplit } = useSplitView()
  const isMarked = isChosen && isSplit
  let next = plant.next

  if (isWatered) {
    next = copy.wateredNext
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, pressed && looks.pressedRow, isMarked && looks.markedRow]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isMarked }}
      style={pickRowLook}
      onPress={function choose() {
        onChoose(plant.id)
      }}
    >
      <View style={looks.rowWords}>
        <Text
          numberOfLines={1}
          style={[looks.name, isMarked && looks.markedWords]}
        >
          {plant.name}
        </Text>
        <Text
          numberOfLines={1}
          style={[looks.place, isMarked && looks.markedPlace]}
        >
          {plant.place}
        </Text>
      </View>
      <Text style={[looks.place, isMarked && looks.markedPlace]}>{next}</Text>
    </Pressable>
  )
}

interface PlantDetailProps {
  plant: Plant
  isWatered: boolean
  onWater: (plantId: string) => void
}

function PlantDetail({ plant, isWatered, onWater }: PlantDetailProps) {
  let action = copy.waterAction
  let variant: 'primary' | 'secondary' = 'primary'

  if (isWatered) {
    action = copy.wateredAction
    variant = 'secondary'
  }

  return (
    <ScrollView contentContainerStyle={looks.detail}>
      <View>
        <Text accessibilityRole="header" style={looks.title}>
          {plant.name}
        </Text>
        <Text style={looks.titlePlace}>{plant.place}</Text>
      </View>

      <Text style={looks.note}>{plant.note}</Text>

      <View>
        {plant.facts.map(function showFact({ name, text }) {
          return (
            <View key={name} style={looks.fact}>
              <Text style={looks.factName}>{name}</Text>
              <Text style={looks.factText}>{text}</Text>
            </View>
          )
        })}
      </View>

      <Button
        entrance="none"
        label={action}
        style={looks.action}
        variant={variant}
        onPress={function water() {
          onWater(plant.id)
        }}
      />
    </ScrollView>
  )
}

const looks = StyleSheet.create({
  list: {
    padding: 10,
    paddingTop: 18,
  },
  listTitle: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.7,
    lineHeight: 32,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  pressedRow: {
    backgroundColor: design.accent,
  },
  markedRow: {
    backgroundColor: design.primary,
  },
  rowWords: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 21,
  },
  markedWords: {
    color: design.primaryForeground,
  },
  place: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 19,
  },
  markedPlace: {
    color: design.primaryForeground,
    opacity: 0.72,
  },
  detail: {
    gap: 20,
    maxWidth: 480,
    paddingHorizontal: 28,
    paddingVertical: 18,
  },
  title: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.7,
    lineHeight: 32,
  },
  titlePlace: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 21,
  },
  note: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 25,
  },
  action: {
    minWidth: 148,
    height: 44,
    alignSelf: 'flex-start',
  },
  fact: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: design.border,
  },
  factName: {
    color: design.mutedForeground,
    fontSize: 15,
  },
  factText: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
    textAlign: 'right',
  },
})
