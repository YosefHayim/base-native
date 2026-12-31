import { StyleSheet, View } from 'react-native'

import { Button } from '../../buttons/button/button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { PollAnswer } from './answer'
import { type PollProps, usePoll } from './parts'

export type { PollResults } from './parts'
export type { PollCount, PollOption } from './rules'

export function Poll(settings: PollProps) {
  const { label, description, disabled = false, style } = settings
  const styles = useStyles(createStyles)
  const poll = usePoll(settings)

  return (
    <View style={[styles.frame, disabled && styles.disabled, style]}>
      <View style={styles.heading}>
        <Text style={styles.question}>{label}</Text>
        {description != null && <Text style={styles.quiet}>{description}</Text>}
      </View>

      <View aria-label={label} role={poll.groupRole} style={styles.options}>
        {poll.answers.map(function showAnswer({ id, ...answer }) {
          return <PollAnswer {...answer} key={id} />
        })}
      </View>

      <View style={styles.footer}>
        <View style={styles.facts}>
          <MovingNumber usualEffect="count" style={styles.quiet}>
            {poll.votesWords}
          </MovingNumber>
          {poll.timeWords != '' && <View style={styles.point} />}
          {poll.timeWords != '' && (
            <Text style={styles.quiet}>{poll.timeWords}</Text>
          )}
        </View>

        {poll.hasVoteButton && (
          <Button
            disabled={poll.isVoteButtonDisabled}
            entrance="none"
            label={poll.words.vote}
            onPress={poll.sendDraft}
            size="sm"
          />
        )}

        {poll.hasChangeButton && (
          <Button
            disabled={disabled}
            entrance="none"
            label={poll.words.changeVote}
            onPress={poll.changeDraft}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      gap: 4,
    },
    question: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: design.titleSize + 6,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    options: {
      gap: 8,
    },
    footer: {
      minHeight: design.controlHeightSmall,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    facts: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    point: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: design.ring,
    },
  })

  return styles
}

prepareStyles(createStyles)
