import { StyleSheet } from 'react-native'

import { useDesign } from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { CopyIcon } from '../icons/single/copy-glyph'
import { RefreshIcon } from '../icons/single/refresh-glyph'
import { ShareIcon } from '../icons/single/share-glyph'
import { ActionButton } from './reply-actions-button'
import {
  CopyAction,
  ReplyActionsBox,
  type ReplyActionsProps,
  ReplyActionsRow,
  useReplyActions,
} from './reply-actions-parts'
import { Reasons } from './reply-actions-reasons'
import { Thumb } from './reply-actions-thumb'

export type { ReplyVote } from './reply-actions-thumb'

export function ReplyActions(settings: ReplyActionsProps) {
  const { text, children, onCopy, onRetry, onShare, onVoteChange } = settings
  const replyActions = useReplyActions(settings)
  const { words, shownVote } = replyActions
  const design = useDesign()

  return (
    <ReplyActionsBox replyActions={replyActions} style={settings.style}>
      {children}

      <ReplyActionsRow
        entrance={settings.entrance}
        replyActions={replyActions}
        style={styles.row}
      >
        <CopyAction
          copiedIcon={<CheckMark color={design.primaryInk} />}
          copyIcon={<CopyIcon color="mutedForeground" width={ICON_SIDE} />}
          onCopy={onCopy}
          text={text}
          words={words}
        />

        {onVoteChange != null && (
          <ActionButton
            chosen={shownVote == 'good'}
            label={words.goodAnswer}
            move="rock"
            onPress={replyActions.handleGoodPress}
          >
            <Thumb isChosen={shownVote == 'good'} vote="good" />
          </ActionButton>
        )}

        {onVoteChange != null && (
          <ActionButton
            chosen={shownVote == 'bad'}
            label={words.badAnswer}
            move="rock"
            onPress={replyActions.handleBadPress}
          >
            <Thumb isChosen={shownVote == 'bad'} vote="bad" />
          </ActionButton>
        )}

        {onRetry != null && (
          <ActionButton label={words.tryAgain} move="turn" onPress={onRetry}>
            <RefreshIcon color="mutedForeground" width={ICON_SIDE} />
          </ActionButton>
        )}

        {onShare != null && (
          <ActionButton label={words.share} onPress={onShare}>
            <ShareIcon color="mutedForeground" width={ICON_SIDE} />
          </ActionButton>
        )}
      </ReplyActionsRow>

      <Reasons
        closeLabel={words.close}
        isAnswered={replyActions.isAnswered}
        isOpen={replyActions.isAskingWhy}
        onClose={replyActions.closeReasons}
        onReasonPress={replyActions.handleReasonPress}
        reasons={replyActions.offeredReasons}
        thanksLabel={words.thanks}
        title={words.whatWasWrong}
      />
    </ReplyActionsBox>
  )
}

const ICON_SIDE = 18

// The first icon stands exactly under the first letter of the answer.
const ROW_EDGE = -9

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: ROW_EDGE,
  },
})
