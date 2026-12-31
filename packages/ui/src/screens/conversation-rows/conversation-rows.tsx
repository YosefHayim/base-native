import { FlatList, ScrollView, StyleSheet, View } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { Skeleton } from '../feedback/skeleton'
import {
  type ConversationRowsProps,
  useConversationRows,
} from './conversation-rows-parts'
import type { InboxConversation } from './inbox-conversations'
import {
  INBOX_FACE_SIDE,
  INBOX_SIDE_GAP,
  InboxRow,
  InboxSearch,
} from './inbox-screen-row'
import { useInboxWords } from './inbox-screen-words'

const ROWS_ON_ONE_SCREEN = 12
const LOADING_WIDTHS = [212, 168, 236, 190, 148, 224, 176] as const

// The conversations, each with its swipes, and the rows that show while loading.
export function ConversationRows(settings: ConversationRowsProps) {
  const styles = useStyles(createStyles)
  const words = useInboxWords(settings.words)
  const rows = useConversationRows(settings)
  const { header, empty, footer } = settings

  const listContent = [styles.listContent, { paddingBottom: rows.bottomRoom }]

  if (rows.status == 'loading') {
    return (
      <View style={[styles.list, settings.style]}>
        {header}
        <LoadingRows label={words.loadingMessages} />
      </View>
    )
  }

  if (rows.status == 'failed') {
    return (
      <ScrollView
        contentContainerStyle={listContent}
        keyboardShouldPersistTaps="handled"
        style={[styles.list, settings.style]}
      >
        {header}
        {empty}
      </ScrollView>
    )
  }

  if (settings.conversations.length == 0 && header == null && empty == null) {
    return null
  }

  function showRow({ item: conversation }: { item: InboxConversation }) {
    let flyingPictureId: string | undefined

    if (settings.flyingPictures) {
      flyingPictureId = conversation.id
    }

    return (
      <InboxRow
        conversation={conversation}
        flyingPictureId={flyingPictureId}
        open={rows.openRowId == conversation.id}
        words={words}
        onArchive={rows.archive}
        onOpenChange={rows.changeOpenRow}
        onPinnedChange={settings.onPinnedChange}
        onPress={settings.onOpen}
        onReadChange={settings.onReadChange}
      />
    )
  }

  return (
    <InboxSearch value={rows.search}>
      <FlatList
        ListEmptyComponent={<View style={styles.empty}>{empty}</View>}
        ListFooterComponent={<View>{footer}</View>}
        ListHeaderComponent={<View>{header}</View>}
        contentContainerStyle={listContent}
        data={rows.shownConversations}
        extraData={rows.openRowId}
        initialNumToRender={ROWS_ON_ONE_SCREEN}
        keyExtractor={readId}
        keyboardShouldPersistTaps="handled"
        renderItem={showRow}
        style={[styles.list, settings.style]}
      />
    </InboxSearch>
  )
}

function LoadingRows({ label }: { label: string }) {
  const styles = useStyles(createStyles)

  return (
    <View accessible={true} aria-busy={true} aria-label={label} role="status">
      {LOADING_WIDTHS.map(function showLoadingRow(width) {
        return (
          <View key={width} style={styles.loadingRow}>
            <Skeleton entrance="none" style={styles.loadingFace} />
            <View style={styles.loadingWords}>
              <Skeleton entrance="none" style={styles.loadingName} />
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, { width }]}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function readId(conversation: InboxConversation) {
  return conversation.id
}

function createStyles() {
  const styles = StyleSheet.create({
    list: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
    },
    empty: {
      flexGrow: 1,
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 14,
      paddingHorizontal: INBOX_SIDE_GAP,
    },
    loadingFace: {
      width: INBOX_FACE_SIDE,
      height: INBOX_FACE_SIDE,
      borderRadius: INBOX_FACE_SIDE / 2,
    },
    loadingWords: {
      flex: 1,
      gap: 9,
    },
    loadingName: {
      width: 116,
      height: 13,
    },
    loadingLine: {
      maxWidth: '100%',
      height: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
