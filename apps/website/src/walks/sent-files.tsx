import { createContext, useContext } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { design } from 'touchmade/design'
import { FileIcon } from 'touchmade/file-icon'
import { Icon } from 'touchmade/icon'
import { drawInsideRing } from 'touchmade/parts/inside-ring'
import { PhotoGrid } from 'touchmade/photo-grid'

import {
  ApronPicture,
  BowlPicture,
  CupPicture,
  VasePicture,
} from '@/docs/example-apps/shop-pictures'

import { type DrawingName, readFileSize, type SentFile } from './file-rules'
import { messagesWords } from './messages-data'
import { VoiceMessage } from './voice-message'

interface FilePictureProps {
  file: SentFile
}

// The photo itself, or the still picture of a video.
export function FilePicture({ file }: FilePictureProps) {
  if (file.drawing != null) {
    return <Drawing name={file.drawing} />
  }

  if (file.picture == null) {
    return <View style={styles.noPicture} />
  }

  return (
    <Image alt="" source={{ uri: file.picture }} style={styles.wholePicture} />
  )
}

interface DrawingProps {
  name: DrawingName
}

export function Drawing({ name }: DrawingProps) {
  switch (name) {
    case 'bowl':
      return <BowlPicture />

    case 'cup':
      return <CupPicture />

    case 'vase':
      return <VasePicture />

    case 'apron':
      return <ApronPicture />
  }
}

const VIDEO_SIGN_SIDE = 22

export function PlaySign() {
  return (
    <View pointerEvents="none" style={styles.middle}>
      <View style={styles.playPlate}>
        <Icon
          color="#ffffff"
          height={VIDEO_SIGN_SIDE}
          name="play"
          width={VIDEO_SIGN_SIDE}
        />
      </View>
    </View>
  )
}

interface FileCardProps {
  file: SentFile
  onPress: () => void
}

// A file with its real name, size and kind.
export function FileCard({ file, onPress }: FileCardProps) {
  const description = describeFile(file)

  return (
    <Pressable
      accessibilityLabel={`${file.name}, ${description}`}
      accessibilityRole="button"
      style={styles.filePress}
      onPress={onPress}
    >
      <Attachment entrance="none" style={[styles.fileCard, styles.clearPlate]}>
        <AttachmentMedia style={styles.fileSign}>
          <FileIcon entrance="none" kind={pickIconKind(file)} size="md" />
        </AttachmentMedia>
        <AttachmentContent style={styles.fileWords}>
          <AttachmentTitle>{file.name}</AttachmentTitle>
          <AttachmentDescription>{description}</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </Pressable>
  )
}

export function describeFile({ ending, byteCount }: SentFile) {
  const size = readFileSize(byteCount)

  if (ending == '') {
    return size
  }

  return `${ending.toUpperCase()}, ${size}`
}

// The kit has a sign for each of these. Every other file gets a plain page.
const ENDINGS_WITH_SIGN = [
  'csv',
  'doc',
  'docx',
  'gif',
  'html',
  'jpeg',
  'jpg',
  'json',
  'mp3',
  'mp4',
  'pdf',
  'png',
  'ppt',
  'pptx',
  'psd',
  'rar',
  'svg',
  'txt',
  'wav',
  'webp',
  'xls',
  'xlsx',
  'xml',
  'zip',
]

export function pickIconKind({ ending }: SentFile) {
  const kind = ending.toLowerCase()

  if (ENDINGS_WITH_SIGN.includes(kind)) {
    return kind
  }

  return 'document'
}

export function isPhotoOrVideo({ kind }: SentFile) {
  return kind == 'photo' || kind == 'video'
}

// What a message without words is called, such as Photo or prices.pdf.
export function nameFiles(files: readonly SentFile[]) {
  const [firstFile] = files

  if (firstFile == null) {
    return ''
  }

  if (files.length > 1) {
    if (files.every(isPhotoOrVideo)) {
      return `${files.length} ${messagesWords.photos}`
    }

    return `${files.length} ${messagesWords.files}`
  }

  switch (firstFile.kind) {
    case 'photo':
      return messagesWords.photo

    case 'video':
      return messagesWords.video

    case 'voice':
      return messagesWords.voiceMessage

    default:
      return firstFile.name
  }
}

// The conversation says what happens, so its messages can stay as they are.
export const OpenSentFile = createContext(function openNothing(
  _file: SentFile,
) {})

interface SentFilesProps {
  files: readonly SentFile[]
}

// What went along with a message: photos large, everything else as a card.
export function SentFiles({ files }: SentFilesProps) {
  const onOpen = useContext(OpenSentFile)
  const pictures = files.filter(isPhotoOrVideo)
  const otherFiles = files.filter(function isOther(file) {
    return isPhotoOrVideo(file) == false
  })
  // Two stand side by side. With an odd number, the first one gets a whole row.
  const largePictures = pictures.slice(0, pictures.length % 2)
  const smallPictures = pictures.slice(pictures.length % 2)

  return (
    <View style={styles.files}>
      {largePictures.map(function showLarge(file) {
        return <OnePicture key={file.id} file={file} onOpen={onOpen} />
      })}

      {smallPictures.length > 0 && (
        <ManyPictures files={smallPictures} onOpen={onOpen} />
      )}

      {otherFiles.map(function showFile(file) {
        if (file.kind == 'voice') {
          return <VoiceMessage key={file.id} file={file} />
        }

        return (
          <FileCard
            key={file.id}
            file={file}
            onPress={function openFile() {
              onOpen(file)
            }}
          />
        )
      })}
    </View>
  )
}

const PICTURE_WIDTH = 232
const LOWEST_PICTURE = 130
const HIGHEST_PICTURE = 290

function readPictureHeight({ width, height }: SentFile) {
  if (width == null || height == null || width == 0) {
    return PICTURE_WIDTH
  }

  const wholeHeight = (PICTURE_WIDTH * height) / width

  return Math.min(HIGHEST_PICTURE, Math.max(LOWEST_PICTURE, wholeHeight))
}

interface OnePictureProps {
  file: SentFile
  onOpen: (file: SentFile) => void
}

function OnePicture({ file, onOpen }: OnePictureProps) {
  let label = messagesWords.openPhoto

  if (file.kind == 'video') {
    label = messagesWords.openVideo
  }

  return (
    <Pressable
      accessibilityLabel={`${label}, ${file.name}`}
      accessibilityRole="button"
      style={[styles.picture, { height: readPictureHeight(file) }]}
      onPress={function openLarge() {
        onOpen(file)
      }}
    >
      <View style={styles.underTheRing}>
        <FilePicture file={file} />
      </View>
      {file.kind == 'video' && <PlaySign />}
    </Pressable>
  )
}

interface ManyPicturesProps {
  files: readonly SentFile[]
  onOpen: (file: SentFile) => void
}

function ManyPictures({ files, onOpen }: ManyPicturesProps) {
  const rowCount = Math.ceil(files.length / 2)

  return (
    <View style={styles.pictures}>
      <PhotoGrid
        columns={2}
        entrance="none"
        height={rowCount * (PICTURE_WIDTH / 2)}
        label={nameFiles(files)}
        photos={files.map(describeForGrid)}
        renderPhoto={showGridPicture}
        tools={false}
        onPhotoPress={function openLarge({ file }) {
          onOpen(file)
        }}
      />
    </View>
  )
}

export function describeForGrid(file: SentFile) {
  return { id: file.id, label: file.name, file }
}

export function showGridPicture({ file }: ReturnType<typeof describeForGrid>) {
  return (
    <View style={styles.wholePicture}>
      <FilePicture file={file} />
      {file.kind == 'video' && <PlaySign />}
    </View>
  )
}

const styles = StyleSheet.create({
  files: {
    gap: 4,
  },
  picture: {
    width: PICTURE_WIDTH,
    maxWidth: '100%',
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
    outlineColor: design.viewerInk,
    ...drawInsideRing(16),
    // A thin line is lost on a photo.
    outlineWidth: 2,
  },
  // Otherwise the photo would hide the ring of the keys.
  underTheRing: {
    ...StyleSheet.absoluteFill,
    zIndex: -1,
  },
  pictures: {
    width: PICTURE_WIDTH,
    maxWidth: '100%',
  },
  wholePicture: {
    width: '100%',
    height: '100%',
  },
  noPicture: {
    width: '100%',
    height: '100%',
    backgroundColor: design.viewerBackground,
  },
  middle: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPlate: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: design.viewerControl,
  },
  filePress: {
    ...drawInsideRing(16),
    backgroundColor: design.card,
  },
  // The part to press has the plate. A second one would hide its ring.
  clearPlate: {
    backgroundColor: design.transparent,
  },
  fileCard: {
    width: PICTURE_WIDTH,
    borderRadius: 16,
  },
  fileSign: {
    backgroundColor: design.transparent,
  },
  fileWords: {
    flex: 1,
    minWidth: 0,
  },
})
