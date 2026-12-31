import { SectionList, StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { Text } from '../../words-and-labels/text/text'
import type { AppNotification } from '../notifications-rules'
import {
  NOTIFICATION_SIDE_GAP,
  NOTIFICATION_SIGN_SIDE,
  NotificationRow,
} from '../notifications-screen/row'
import {
  type NotificationRowsProps,
  type NotificationSection,
  readNotificationId,
  useNotificationRows,
} from './parts'

const ROWS_ON_ONE_SCREEN = 12
const LOADING_WIDTHS = [218, 174, 236, 196, 152, 226, 182] as const

// The notifications, newest first, under the day they came.
export function NotificationRows(settings: NotificationRowsProps) {
  const styles = useStyles(createStyles)
  const rows = useNotificationRows(settings)

  if (settings.waiting) {
    return (
      <View style={[styles.list, settings.style]}>
        {settings.header}
        <LoadingRows label={rows.words.loadingNotifications} />
      </View>
    )
  }

  function showRow({
    item,
    section,
  }: {
    item: AppNotification
    section: NotificationSection
  }) {
    return (
      <NotificationRow
        dayWords={rows.writeRowDay(item, section)}
        locale={rows.locale}
        notification={item}
        offline={settings.offline == true}
        open={rows.openRowId == item.id}
        words={rows.words}
        onAnswer={settings.onAnswer && rows.answer}
        onOpenChange={rows.changeOpenRow}
        onPress={settings.onOpen}
        onReadChange={settings.onReadChange}
        onRemove={settings.onRemove && rows.remove}
      />
    )
  }

  function showSectionTitle({ section }: { section: NotificationSection }) {
    return (
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {rows.nameSection(section)}
        </Text>
      </View>
    )
  }

  return (
    <SectionList
      ListEmptyComponent={settings.empty}
      ListFooterComponent={<View>{settings.footer}</View>}
      ListHeaderComponent={settings.header}
      contentContainerStyle={{
        paddingBottom: (settings.bottomInset ?? 0) + 24,
      }}
      initialNumToRender={ROWS_ON_ONE_SCREEN}
      keyExtractor={readNotificationId}
      renderItem={showRow}
      renderSectionHeader={showSectionTitle}
      sections={rows.sections}
      stickySectionHeadersEnabled={false}
      style={[styles.list, settings.style]}
    />
  )
}

interface LoadingRowsProps {
  label: string
}

function LoadingRows({ label }: LoadingRowsProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessible={true} aria-busy={true} aria-label={label} role="status">
      {LOADING_WIDTHS.map(function showLoadingRow(width) {
        return (
          <View key={width} style={styles.loadingRow}>
            <Skeleton entrance="none" style={styles.loadingSign} />
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingTitle, { width }]}
              />
              <Skeleton entrance="none" style={styles.loadingTime} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      flex: 1,
    },
    section: {
      paddingTop: 22,
      paddingBottom: 4,
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    sectionTitle: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
    loadingRow: {
      flexDirection: 'row',
      gap: 14,
      paddingVertical: 14,
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    loadingSign: {
      width: NOTIFICATION_SIGN_SIDE,
      height: NOTIFICATION_SIGN_SIDE,
      borderRadius: NOTIFICATION_SIGN_SIDE / 2,
    },
    loadingWords: {
      flex: 1,
      gap: 9,
      paddingTop: 5,
    },
    loadingTitle: {
      maxWidth: '100%',
      height: 13,
    },
    loadingTime: {
      width: 64,
      height: 11,
    },
  })

  return styles
}

prepareStyles(createStyles)
