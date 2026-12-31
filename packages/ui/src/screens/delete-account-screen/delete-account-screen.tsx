import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useLocale } from '../../design/locale'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { DownloadIcon } from '../../icons/single/download-glyph'
import { Text } from '../../words-and-labels/text/text'
import { HoldToDelete } from '../hold-to-delete/hold-to-delete'
import type { HoldToDeleteProps } from '../hold-to-delete/parts'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { ScreenRow, ScreenRowGroup } from '../screen-row'
import { type AccountLoss, WhatYouLose } from '../what-you-lose/what-you-lose'
import { type DeleteAccountWords, useDeleteAccountWords } from './words'

export type { AccountLoss } from '../what-you-lose/what-you-lose'
export type { DeleteAccountWords } from './words'

export interface LeavingReason {
  id: string
  label: string
  // A smaller step that solves it without deleting, such as turning emails off.
  instead?: { label: string; onPress: () => void }
}

interface DeleteAccountScreenProps {
  losses: readonly AccountLoss[]
  reasons?: readonly LeavingReason[]
  // The day the last copy is gone. Until then, signing in brings all of it back.
  goneOn?: Date
  onDelete: HoldToDeleteProps['onDelete']
  onExport?: (() => void) | undefined
  onDone?: (() => void) | undefined
  onBack?: (() => void) | undefined
  // Writes numbers and dates the way people do there, such as he or de-DE.
  locale?: string
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<DeleteAccountWords>
  style?: StyleProp<ViewStyle>
}

export function DeleteAccountScreen({
  losses,
  reasons = [],
  goneOn,
  onDelete,
  onExport,
  onDone,
  onBack,
  locale: passedLocale,
  picture,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: DeleteAccountScreenProps) {
  const words = useDeleteAccountWords(passedWords)
  const locale = useLocale(passedLocale)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [reasonId, setReasonId] = useState<string | null>(null)
  const [isDeleted, setIsDeleted] = useState(false)
  // Shared by the button and the numbers that run down while it is held.
  const holdProgress = useAnimatedValue(0)

  if (isDeleted) {
    let deletedLine = words.deletedLine

    if (goneOn != null) {
      const lastDay = goneOn.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })

      deletedLine = words.deletedUntilLine(lastDay)
    }

    return (
      <ScreenFrame
        footer={
          onDone != null && (
            <ScreenButton label={words.close} onPress={onDone} />
          )
        }
        insets={insets}
        line={deletedLine}
        placement="middle"
        style={style}
        title={words.deletedTitle}
      >
        <Announcement words={`${words.deletedTitle}. ${deletedLine}`} />
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <HoldToDelete
          progress={holdProgress}
          reasonId={reasonId}
          words={passedWords}
          onDelete={onDelete}
          onDeleted={function showDeleted() {
            setIsDeleted(true)
          }}
        />
      }
      insets={insets}
      line={words.line}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <WhatYouLose
        locale={passedLocale}
        losses={losses}
        progress={holdProgress}
      />

      {onExport != null && (
        <ScreenRowGroup>
          <ScreenRow
            line={words.exportLine}
            sign={
              <DownloadIcon color={design.foreground} height={22} width={22} />
            }
            title={words.export}
            onPress={onExport}
          />
        </ScreenRowGroup>
      )}

      {reasons.length > 0 && (
        <View accessibilityRole="radiogroup">
          <ScreenRowGroup note={words.whyNote} title={words.why}>
            {reasons.map(function showReason(reason) {
              const isChosen = reason.id == reasonId

              return (
                <View key={reason.id}>
                  <ScreenRow
                    selected={isChosen}
                    title={reason.label}
                    onPress={function chooseReason() {
                      setReasonId(reason.id)
                    }}
                  />

                  {isChosen && reason.instead != null && (
                    <Pressable
                      accessibilityRole="button"
                      style={styles.instead}
                      onPress={reason.instead.onPress}
                    >
                      <Text style={styles.insteadWords}>
                        {reason.instead.label}
                      </Text>
                    </Pressable>
                  )}
                </View>
              )
            })}
          </ScreenRowGroup>
        </View>
      )}
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    instead: {
      minHeight: 44,
      justifyContent: 'center',
      paddingBottom: 8,
    },
    insteadWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
