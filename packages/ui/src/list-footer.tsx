import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Announcement } from './announcement'
import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { ListFooterStatus } from './list-footer-next-page'
import { WarningMark } from './marks'
import { Spinner } from './spinner'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export { type ListFooterStatus, useNextPage } from './list-footer-next-page'

interface ListFooterProps {
  status: ListFooterStatus
  onLoadMore: () => void
  automatic?: boolean
  onRetry?: () => void
  moreLabel?: string
  loadingLabel?: string
  errorMessage?: string
  retryLabel?: string
  endMessage?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LoadFailureProps {
  message: string
  retryLabel: string
  onRetry: () => void
}

interface ListEndProps {
  message: string
}

interface EndReached {
  status: ListFooterStatus
  onLoadMore: () => void
}

interface SpokenStatus {
  status: ListFooterStatus
  loadingLabel: string
  errorMessage: string
  endMessage: string
}

export function ListFooter({
  status,
  onLoadMore,
  automatic = false,
  onRetry = onLoadMore,
  moreLabel = 'Load more',
  loadingLabel = 'Loading more',
  errorMessage = 'Could not load more.',
  retryLabel = 'Try again',
  endMessage = 'You have seen everything',
  style,
  entrance,
}: ListFooterProps) {
  const looks = useLooks(describeLooks)
  const spokenWords = pickSpokenWords({
    status,
    loadingLabel,
    errorMessage,
    endMessage,
  })

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      {status == 'idle' && automatic == false && (
        <Button
          entrance="none"
          label={moreLabel}
          size="sm"
          variant="outline"
          onPress={onLoadMore}
        />
      )}

      {status == 'loading' && <Spinner entrance="none" label={loadingLabel} />}

      {status == 'error' && (
        <LoadFailure
          message={errorMessage}
          retryLabel={retryLabel}
          onRetry={onRetry}
        />
      )}

      {status == 'end' && <ListEnd message={endMessage} />}

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

function LoadFailure({ message, retryLabel, onRetry }: LoadFailureProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <View style={looks.failure}>
      <View style={looks.failureWords}>
        <WarningMark color={theme.destructive} />
        <Text style={looks.failureMessage}>{message}</Text>
      </View>

      <Button
        entrance="none"
        label={retryLabel}
        size="sm"
        variant="outline"
        onPress={onRetry}
      />
    </View>
  )
}

function ListEnd({ message }: ListEndProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.end}>
      <View style={looks.line} />
      <Text style={looks.endMessage}>{message}</Text>
      <View style={looks.line} />
    </View>
  )
}

// A FlatList says that its end is reached again and again, also while a page is
// on its way. This loads only when there is something to load.
export function createEndReached({ status, onLoadMore }: EndReached) {
  return function loadAtTheEnd() {
    if (status == 'idle') {
      onLoadMore()
    }
  }
}

function pickSpokenWords({
  status,
  loadingLabel,
  errorMessage,
  endMessage,
}: SpokenStatus): string {
  switch (status) {
    case 'idle':
      return ''

    case 'loading':
      return loadingLabel

    case 'error':
      return errorMessage

    case 'end':
      return endMessage
  }
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // One height for every status, so the list never jumps at its end.
    frame: {
      width: '100%',
      minHeight: theme.controlHeightSmall + theme.dialogGap * 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.dialogGap,
      paddingVertical: theme.dialogGap,
    },
    failure: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: theme.dialogGap,
      rowGap: theme.actionGap,
    },
    failureWords: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    failureMessage: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    end: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.border,
    },
    endMessage: {
      flexShrink: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
