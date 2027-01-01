import { useMemo, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { design as lightDesign } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'
import {
  type DocumentHit,
  DocumentViewer,
  type DrawnPage,
} from 'touchmade/document-viewer'
import { FileIcon } from 'touchmade/file-icon'
import { ImageViewer } from 'touchmade/image-viewer'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { VideoPlayer } from 'touchmade/video-player'

import { findInPages, LINES_ON_A_PAGE, type SentFile } from './file-rules'
import { localFiles } from './local-files'
import { messagesWords, pictureWords } from './messages-data'
import { PdfPages } from './pdf-pages'
import { Drawing, describeFile, pickIconKind } from './sent-files'

interface FileScreenProps {
  file: SentFile
  // The other photos of the conversation, to leaf through.
  photos: readonly SentFile[]
  insets: ScreenInsets
  onBack: () => void
}

// One file, as large as the screen allows.
export function FileScreen({ file, photos, insets, onBack }: FileScreenProps) {
  if (file.kind == 'photo') {
    return (
      <PhotoScreen
        file={file}
        insets={insets}
        photos={photos}
        onBack={onBack}
      />
    )
  }

  if (file.kind == 'video') {
    return (
      <DarkScreen file={file} insets={insets} onBack={onBack}>
        <View style={styles.middle}>
          <VideoPlayer
            entrance="none"
            size="lg"
            videoUrl={file.address}
            {...(file.picture != null && { thumbnailUrl: file.picture })}
          />
        </View>
      </DarkScreen>
    )
  }

  if (file.kind == 'text') {
    return <TextScreen file={file} insets={insets} onBack={onBack} />
  }

  if (file.kind == 'pdf' && Platform.OS == 'web') {
    return (
      <ScreenFrame
        action={<SaveButton file={file} />}
        insets={insets}
        line={describeFile(file)}
        title={file.name}
        onBack={onBack}
      >
        <PdfPages address={file.address} name={file.name} />
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      footer={
        <ScreenButton
          label={messagesWords.save}
          onPress={function saveFile() {
            localFiles.save(file)
          }}
        />
      }
      insets={insets}
      line={`${describeFile(file)}. ${messagesWords.cannotShow}`}
      picture={<FileIcon entrance="none" kind={pickIconKind(file)} size="lg" />}
      title={file.name}
      onBack={onBack}
    />
  )
}

interface OneFileProps {
  file: SentFile
}

function SaveButton({ file }: OneFileProps) {
  // The drawn examples have no file behind them.
  if (file.address == '') {
    return null
  }

  return (
    <ScreenButton
      label={messagesWords.save}
      variant="quiet"
      onPress={function saveFile() {
        localFiles.save(file)
      }}
    />
  )
}

function PhotoScreen({ file, photos, insets, onBack }: FileScreenProps) {
  const design = useDesign()
  const firstPlace = photos.findIndex(function isThis({ id }) {
    return id == file.id
  })

  return (
    <View
      style={[
        styles.whole,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: design.viewerBackground,
        },
      ]}
    >
      <ImageViewer
        defaultIndex={Math.max(0, firstPlace)}
        defaultOpen={true}
        entrance="none"
        words={pictureWords}
        pictures={photos.map(function describePhoto(photo) {
          const picture = { address: photo.address, label: photo.name }

          if (photo.drawing == null) {
            return picture
          }

          return { ...picture, drawing: <Drawing name={photo.drawing} /> }
        })}
        stage="parent"
        onOpenChange={onBack}
      />
    </View>
  )
}

interface DarkScreenProps {
  file: SentFile
  insets: ScreenInsets
  onBack: () => void
  children: React.ReactNode
}

function DarkScreen({ file, insets, onBack, children }: DarkScreenProps) {
  const design = useDesign()

  return (
    <View style={[styles.whole, { backgroundColor: design.viewerBackground }]}>
      <View style={[styles.whole, { paddingTop: insets.top }]}>
        {children}
        <Text style={[styles.name, { color: design.viewerInk }]}>
          {file.name}
        </Text>
        <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
          <ScreenButton
            label={messagesWords.close}
            variant="outline"
            onPress={onBack}
          />
        </View>
      </View>
    </View>
  )
}

const PAPER = { width: 595, height: 842 }
const MARGIN = 52
const LETTER_SIZE = 11
const LETTER_WIDTH = LETTER_SIZE * 0.6
const LINE_HEIGHT = 16
const noPages: readonly string[] = []

interface TextScreenProps {
  file: SentFile
  insets: ScreenInsets
  onBack: () => void
}

function TextScreen({ file, insets, onBack }: TextScreenProps) {
  const design = useDesign()
  const [search, setSearch] = useState('')
  const { pages = noPages, isFirstPart = false } = file
  const papers = useMemo(
    function describePapers() {
      return pages.map(function describePage(_page, position) {
        return { id: String(position), ...PAPER }
      })
    },
    [pages],
  )

  const hits = findInPages(pages, search).map(function placeHit(
    { pageNumber, lineNumber, start },
    position,
  ): DocumentHit {
    return {
      id: String(position),
      pageNumber,
      place: {
        across: (MARGIN + start * LETTER_WIDTH) / PAPER.width,
        down: (MARGIN + lineNumber * LINE_HEIGHT) / PAPER.height,
        width: (search.length * LETTER_WIDTH) / PAPER.width,
        height: LINE_HEIGHT / PAPER.height,
      },
    }
  })

  function drawPage({ pageNumber, width }: DrawnPage) {
    const scale = width / PAPER.width

    return (
      <Text
        numberOfLines={LINES_ON_A_PAGE}
        style={[
          styles.paper,
          {
            padding: MARGIN * scale,
            fontSize: LETTER_SIZE * scale,
            lineHeight: LINE_HEIGHT * scale,
          },
        ]}
      >
        {pages[pageNumber - 1]}
      </Text>
    )
  }

  return (
    <ScreenFrame
      action={<SaveButton file={file} />}
      insets={insets}
      onBack={onBack}
    >
      {isFirstPart && (
        <Text style={[styles.firstPart, { color: design.mutedForeground }]}>
          {messagesWords.firstPart}
        </Text>
      )}
      <DocumentViewer
        description={describeFile(file)}
        hits={hits}
        pages={papers}
        renderPage={drawPage}
        search={search}
        title={file.name}
        onSearchChange={setSearch}
      />
    </ScreenFrame>
  )
}

const styles = StyleSheet.create({
  whole: {
    flex: 1,
    minHeight: 0,
  },
  middle: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    paddingVertical: 12,
    fontSize: 15,
    textAlign: 'center',
  },
  firstPart: {
    paddingBottom: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  foot: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 320,
    paddingHorizontal: 24,
  },
  paper: {
    // The paper is white in the dark too, so the words on it stay black.
    color: lightDesign.foreground,
    fontFamily: Platform.select({
      android: 'monospace',
      default: 'Menlo',
      web: 'ui-monospace, Menlo, Consolas, monospace',
    }),
  },
})
