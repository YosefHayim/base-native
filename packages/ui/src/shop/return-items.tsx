import { StyleSheet, View } from 'react-native'

import { StatusButton } from '../buttons/status-button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  BOX_SIDE,
  CARD_PADDING,
  ItemCard,
  ItemWords,
  ROW_GAP,
} from './return-items-item'
import {
  ReturnItemsList,
  type ReturnItemsProps,
  useReturnItems,
} from './return-items-parts'
import { ItemQuestions, Problem } from './return-items-questions'
import { RefundPart } from './return-items-refund'
import { readItemAnswer } from './return-items-rules'
import { SentLine } from './return-items-sent'

export type {
  RefundChoice,
  ReturnableItem,
  ReturnLine,
  ReturnPhoto,
  ReturnReason,
  ReturnRequest,
} from './return-items-rules'

export function ReturnItems(settings: ReturnItemsProps) {
  const styles = useStyles(createStyles)
  const form = useReturnItems(settings)
  const { words, request } = form

  return (
    <Entrance preset={settings.entrance} style={[styles.whole, settings.style]}>
      <View style={styles.parts}>
        {form.returnableItems.length == 0 && (
          <Text style={styles.quiet}>{words.empty}</Text>
        )}

        {form.returnableItems.length > 0 && (
          <View style={styles.part}>
            <Text style={styles.title}>{words.pickItems}</Text>

            <ReturnItemsList
              label={words.pickItems}
              role="group"
              style={styles.cards}
            >
              {form.returnableItems.map(function showItem(item) {
                const line = form.findLine(item.id)
                const answer = readItemAnswer(item, form.today)

                return (
                  <ItemCard
                    hasPicturePlace={form.hasPicturePlace}
                    isChosen={line != null}
                    isDisabled={form.isLocked}
                    item={item}
                    key={item.id}
                    line={form.describeItem(item)}
                    price={form.writePrice(item)}
                    onPress={function toggle() {
                      form.toggleItem(item)
                    }}
                  >
                    {line != null && answer.kind == 'returnable' && (
                      <ItemQuestions
                        isDisabled={form.isLocked}
                        line={line}
                        most={answer.most}
                        photos={form.listPhotos(item.id)}
                        problem={form.pickShownProblem(line)}
                        reasons={form.reasons}
                        words={words}
                        onAddPhoto={settings.onAddPhoto}
                        onLineChange={form.changeLine}
                        onRemovePhoto={settings.onRemovePhoto}
                        onRetryPhoto={settings.onRetryPhoto}
                      />
                    )}
                  </ItemCard>
                )
              })}
            </ReturnItemsList>
          </View>
        )}

        {form.stayingItems.length > 0 && (
          <View style={styles.part}>
            <Text style={styles.smallTitle}>{words.staysTitle}</Text>

            <ReturnItemsList
              label={words.staysTitle}
              role="list"
              style={styles.cards}
            >
              {form.stayingItems.map(function showStayingItem(item) {
                return (
                  <View key={item.id} role="listitem" style={styles.staying}>
                    <ItemWords
                      hasPicturePlace={form.hasPicturePlace}
                      item={item}
                      line={form.describeItem(item)}
                      price={form.writePrice(item)}
                    />
                  </View>
                )
              })}
            </ReturnItemsList>
          </View>
        )}

        {request.lines.length > 0 && form.refunds.length > 0 && (
          <RefundPart
            isDisabled={form.isLocked}
            isMissing={form.isRefundMissing}
            items={form.items}
            refunds={form.refunds}
            request={request}
            words={words}
            writeAmount={form.writeAmount}
            onRefundChange={form.changeRefund}
          />
        )}

        {form.returnableItems.length > 0 && (
          <View style={styles.send}>
            {form.showsMissing && <Problem line={form.missingLine} />}
            {/* The answers stay where they are, so nothing jumps away. */}
            <CrossFade name={String(form.isSent)}>
              {form.isSent && <SentLine line={words.sent} />}
              {form.isSent == false && (
                <StatusButton
                  disabled={request.lines.length == 0}
                  disabledReason={words.pickFirst}
                  entrance="none"
                  failedReason={words.failed}
                  label={words.sendRequest}
                  status={form.sendStatus}
                  onPress={form.send}
                />
              )}
            </CrossFade>
          </View>
        )}

        <Announcement words={form.spokenLine} />
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    parts: {
      gap: 26,
    },
    part: {
      gap: 10,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    smallTitle: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    cards: {
      gap: 10,
    },
    staying: {
      flexDirection: 'row',
      gap: ROW_GAP,
      // Its picture and title stand below the ones in the cards.
      paddingStart: 1 + CARD_PADDING + BOX_SIDE + ROW_GAP,
      paddingEnd: 1 + CARD_PADDING,
      paddingVertical: 6,
    },
    send: {
      gap: 10,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
