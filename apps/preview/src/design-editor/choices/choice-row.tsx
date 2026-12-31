import { type ReactNode, useRef } from 'react'
import {
  type KeyDownEvent,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { IconName } from 'touchmade/icon'

import { ChoiceTile, type PictureMoment } from './choice-tile'
import { RowTitle } from './row-title'

interface NamedChoice<Id> {
  id: Id
  name: string
}

interface ChoiceRowProps<Id> {
  title: string
  icon: IconName
  choices: readonly NamedChoice<Id>[]
  chosenId: Id
  onChoose: (id: Id) => void
  drawPicture: (id: Id, moment: PictureMoment) => ReactNode
}

const MOST_CHOICES_IN_LINE = 4

// One setting: its name with an icon, and beside it what every choice does.
export function ChoiceRow<Id extends string>({
  title,
  icon,
  choices,
  chosenId,
  onChoose,
  drawPicture,
}: ChoiceRowProps<Id>) {
  const tiles = useRef(new Map<Id, ViewInstance>())

  const choicesInLine = Math.min(choices.length, MOST_CHOICES_IN_LINE)
  const tileWidth: `${number}%` = `${100 / choicesInLine}%`

  function handleKeyDown(keyEvent: KeyDownEvent) {
    const { key, altKey, ctrlKey, metaKey } = keyEvent.nativeEvent

    // The browser goes back a page with these.
    if (altKey || ctrlKey || metaKey) {
      return
    }

    const nextChoice = pickNextChoice(choices, chosenId, key)

    if (nextChoice == null) {
      return
    }

    keyEvent.preventDefault()
    tiles.current.get(nextChoice.id)?.focus()
    onChoose(nextChoice.id)
  }

  return (
    <View style={styles.row}>
      <RowTitle chosenId={chosenId} icon={icon} title={title} />

      <View
        accessibilityLabel={title}
        accessibilityRole="radiogroup"
        style={styles.tiles}
        onKeyDown={handleKeyDown}
      >
        {choices.map(function showTile({ id, name }) {
          function rememberTile(tile: ViewInstance | null) {
            if (tile != null) {
              tiles.current.set(id, tile)
            }
          }

          function handleChoose() {
            onChoose(id)
          }

          function drawOwnPicture(moment: PictureMoment) {
            return drawPicture(id, moment)
          }

          return (
            <View key={id} style={[styles.place, { width: tileWidth }]}>
              <ChoiceTile
                drawPicture={drawOwnPicture}
                isChosen={id == chosenId}
                name={name}
                ref={rememberTile}
                onChoose={handleChoose}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

// After the last one the arrow keys go on with the first.
function pickNextChoice<Id extends string>(
  choices: readonly NamedChoice<Id>[],
  chosenId: Id,
  key: string,
) {
  const place = choices.findIndex(function isChosen(choice) {
    return choice.id == chosenId
  })

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return choices[place + 1] ?? choices[0]

    case 'ArrowLeft':
    case 'ArrowUp':
      return choices.at(place - 1)

    default:
      return undefined
  }
}

const TILE_GAP = 4

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tiles: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -TILE_GAP / 2,
  },
  place: {
    padding: TILE_GAP / 2,
  },
})
