import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { Spinner } from '../feedback/spinner'
import { useWords } from '../hooks/use-words'
import { WarningMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type { ListFooterStatus } from './list-footer-next-page'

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

interface ListFooterWords extends Pick<SharedWords, 'tryAgain'> {
  loadMore: string
  loadingMore: string
  loadingFailed: string
  endReached: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    listFooter: ListFooterWords
  }
}

const englishWords = {
  loadMore: 'Load more',
  loadingFailed: 'Could not load more.',
  endReached: 'You have seen everything',
  // Only heard, with a screen reader.
  loadingMore: 'Loading more',
}

export function ListFooter({
  status,
  onLoadMore,
  automatic = false,
  onRetry = onLoadMore,
  moreLabel,
  loadingLabel,
  errorMessage,
  retryLabel,
  endMessage,
  style,
  entrance,
}: ListFooterProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('listFooter', englishWords, {
    loadMore: moreLabel,
    loadingMore: loadingLabel,
    loadingFailed: errorMessage,
    tryAgain: retryLabel,
    endReached: endMessage,
  })
  const spokenWords = pickSpokenWords({
    status,
    loadingLabel: words.loadingMore,
    errorMessage: words.loadingFailed,
    endMessage: words.endReached,
  })

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      {status == 'idle' && automatic == false && (
        <Button
          entrance="none"
          label={words.loadMore}
          size="sm"
          variant="outline"
          onPress={onLoadMore}
        />
      )}

      {status == 'loading' && (
        <Spinner entrance="none" label={words.loadingMore} />
      )}

      {status == 'error' && (
        <LoadFailure
          message={words.loadingFailed}
          retryLabel={words.tryAgain}
          onRetry={onRetry}
        />
      )}

      {status == 'end' && <ListEnd message={words.endReached} />}

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

function LoadFailure({ message, retryLabel, onRetry }: LoadFailureProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View style={looks.failure}>
      <View style={looks.failureWords}>
        <WarningMark color={design.destructiveInk} />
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // One height for every status, so the list never jumps at its end.
    frame: {
      width: '100%',
      minHeight: design.controlHeightSmall + design.dialogGap * 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
      paddingVertical: design.dialogGap,
    },
    failure: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: design.dialogGap,
      rowGap: design.actionGap,
    },
    failureWords: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    failureMessage: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    end: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    endMessage: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
