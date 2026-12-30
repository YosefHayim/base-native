import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { SelectionBar } from '../buttons/selection-bar'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Skeleton } from '../feedback/skeleton'
import { Text } from '../words-and-labels/text'
import { OrderBar, PathBar } from './file-browser-bars'
import { EntryView } from './file-browser-entry'
import { FolderPicture } from './file-browser-folder'
import {
  EntryList,
  EntryListItem,
  FileBrowserFrame,
  type FileBrowserProps,
  FolderView,
  LoadingBox,
  type OpenBrowser,
} from './file-browser-parts'
import type { BrowserEntry } from './file-browser-rules'

export type { FileLayout } from './file-browser-entry'
export type { FileAction } from './file-browser-parts'
export type { BrowserEntry, FileOrder } from './file-browser-rules'
export type { FileBrowserAllWords } from './file-browser-words'

export function FileBrowser({ onRetry, style, ...settings }: FileBrowserProps) {
  const styles = useStyles(createStyles)

  function showBrowser(browser: OpenBrowser) {
    const { words, status, isEmptyFolder, upload } = browser

    return (
      <>
        <PathBar
          words={words}
          onFolderChange={browser.changeFolder}
          onUpload={upload}
          path={browser.path}
        />

        <OrderBar
          choosing={browser.isChoosing}
          words={words}
          layout={browser.layout}
          onChoosingChange={browser.changeChoosing}
          onLayoutChange={browser.changeLayout}
          onOrderChange={browser.changeOrder}
          order={browser.order}
        />

        <FolderView browser={browser}>
          {status == 'loading' && <LoadingRows label={words.loading} />}

          {status == 'failed' && (
            <FolderNote title={words.failedTitle}>
              {onRetry != null && (
                <Button
                  entrance="none"
                  label={words.tryAgain}
                  onPress={onRetry}
                  size="sm"
                  variant="outline"
                />
              )}
            </FolderNote>
          )}

          {status == 'ready' && isEmptyFolder && (
            <FolderNote note={words.emptyNote} title={words.emptyTitle}>
              {upload != null && (
                <Button
                  entrance="none"
                  label={words.upload}
                  onPress={upload}
                  size="sm"
                  variant="outline"
                />
              )}
            </FolderNote>
          )}

          {status == 'ready' && isEmptyFolder == false && (
            <Entries browser={browser} />
          )}

          {status == 'ready' && browser.hasMore && (
            <View style={styles.more}>
              <Button
                entrance="none"
                label={words.more}
                onPress={browser.showMore}
                size="sm"
                variant="ghost"
              />
            </View>
          )}
        </FolderView>

        {browser.canChoose && (
          <SelectionBar
            actions={browser.barActions}
            count={browser.chosenIds.length}
            words={{ selected: words.formatChosen }}
            onClear={browser.stopChoosing}
            style={styles.selectionBar}
          />
        )}
      </>
    )
  }

  return (
    <FileBrowserFrame
      {...settings}
      renderBrowser={showBrowser}
      style={[styles.browser, style]}
    />
  )
}

// The files and folders, as rows or as tiles.
function Entries({ browser }: { browser: OpenBrowser }) {
  const styles = useStyles(createStyles)
  const isGrid = browser.layout == 'grid'
  const tileWidth = { width: `${100 / browser.columnCount}%` } as const

  function showEntry(entry: BrowserEntry) {
    return (
      <EntryListItem key={entry.id} style={isGrid && tileWidth}>
        <EntryView
          answers={browser.answers}
          choosing={browser.isChoosing}
          chosen={browser.chosenIds.includes(entry.id)}
          entriesByFolder={browser.entriesByFolder}
          entry={entry}
          justLeft={entry.id == browser.leftFolderId}
          words={browser.words}
          layout={browser.layout}
        />
      </EntryListItem>
    )
  }

  return (
    <EntryList style={[styles.entries, isGrid && styles.grid]}>
      {browser.shownEntries.map(showEntry)}
    </EntryList>
  )
}

interface FolderNoteProps {
  title: string
  note?: string
  children: ReactNode
}

// An empty folder, or one that did not open.
function FolderNote({ title, note, children }: FolderNoteProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.note}>
      <FolderPicture papers={[]} width={72} />
      <View style={styles.noteWords}>
        <Text style={styles.noteTitle}>{title}</Text>
        {note != null && <Text style={styles.noteLine}>{note}</Text>}
      </View>
      {children}
    </View>
  )
}

function LoadingRows({ label }: { label: string }) {
  const styles = useStyles(createStyles)

  return (
    <LoadingBox label={label} style={styles.entries}>
      {LOADING_ROWS.map(function showRow(nameWidth) {
        return (
          <View key={nameWidth} style={styles.loadingRow}>
            <Skeleton entrance="none" style={styles.loadingPicture} />
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingName, { width: nameWidth }]}
              />
              <Skeleton entrance="none" style={styles.loadingFacts} />
            </View>
          </View>
        )
      })}
    </LoadingBox>
  )
}

const LOADING_ROWS = [148, 112, 170, 96] as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    browser: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    entries: {
      padding: 6,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    more: {
      alignItems: 'center',
      paddingBottom: 12,
    },
    selectionBar: {
      minWidth: 0,
    },
    note: {
      minHeight: 220,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      padding: 24,
    },
    noteWords: {
      alignItems: 'center',
      gap: 4,
    },
    noteTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center',
    },
    noteLine: {
      maxWidth: 240,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
    },
    loadingRow: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 10,
    },
    loadingPicture: {
      width: 40,
      height: 32,
      borderRadius: 6,
    },
    loadingWords: {
      flex: 1,
      gap: 7,
    },
    loadingName: {
      maxWidth: '100%',
      height: 11,
      borderRadius: 4,
    },
    loadingFacts: {
      width: 72,
      height: 9,
      borderRadius: 4,
    },
  })

  return styles
}

prepareStyles(createStyles)
