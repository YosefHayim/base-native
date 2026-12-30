import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type SavedCardsProps,
  SavedCardsUndoTimes,
  useSavedCards,
} from './saved-cards-parts'
import { SavedCardsRemovedRow } from './saved-cards-removed-row'
import { SavedCardsAddRow, SavedCardsRow } from './saved-cards-row'

export type { SavedCardsWords } from './saved-cards-parts'
export type { SavedCard } from './saved-cards-rules'

export function SavedCards(settings: SavedCardsProps) {
  const styles = useStyles(createStyles)
  const saved = useSavedCards(settings)

  return (
    <Entrance preset={settings.entrance} style={[styles.whole, settings.style]}>
      <View style={styles.heading}>
        <Text style={styles.title}>{saved.title}</Text>

        {saved.canEdit && (
          <Button
            entrance="none"
            label={saved.editLabel}
            size="sm"
            style={styles.edit}
            variant="ghost"
            onPress={saved.toggleEditing}
          />
        )}
      </View>

      <View {...saved.pressParts} style={styles.list}>
        <View accessibilityLabel={saved.title} role="radiogroup">
          {saved.shownCards.map(function showCard(card, cardIndex) {
            const isRemoved = saved.isWaitingForUndo(card.id)
            let rowName = 'card'
            let row = <SavedCardsRow {...saved.readRow(card)} />

            if (isRemoved) {
              rowName = 'waiting'
              row = <SavedCardsRemovedRow {...saved.readRemovedRow(card)} />
            }

            return (
              <View key={card.id} style={cardIndex > 0 && styles.ruled}>
                <CrossFade name={rowName}>{row}</CrossFade>

                {card.id == saved.failedCardId && (
                  <Text style={styles.failed}>{saved.words.notRemoved}</Text>
                )}
              </View>
            )
          })}
        </View>

        {saved.shownCards.length == 0 && (
          <Text style={styles.empty}>{saved.words.empty}</Text>
        )}

        {settings.onAddPress != null && (
          <SavedCardsAddRow label={saved.words.add} onPress={saved.addCard} />
        )}
      </View>

      <SavedCardsUndoTimes {...saved.waiting} />

      <Announcement words={saved.spokenWords} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    heading: {
      minHeight: 40,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    // Its word, not its plate, ends where the list ends.
    edit: {
      marginEnd: -design.buttonPaddingSmall,
    },
    list: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    empty: {
      paddingHorizontal: 12,
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    failed: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
