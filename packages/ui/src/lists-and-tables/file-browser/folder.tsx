import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { FileIcon, listFileIconKinds } from '../../icons/file-icon/file-icon'
import type { BrowserEntry } from './rules'

interface FolderPictureProps {
  // The files that look out of it.
  papers: readonly BrowserEntry[]
  width: number
  // Under a finger the papers come out a little further.
  lifted?: boolean
}

interface PaperPlace {
  start: number
  top: number
  turn: string
}

// Shares of the folder's width, so it is the same drawing in every size.
const FOLDER_RATIO = 0.8
const PAPER_WIDTH = 0.42
const PAPER_HEIGHT = 0.5
const PAPER_LIFT = 0.07

// A folder shows what is in it before anybody opens it: its papers look out,
// and an empty one lies flat.
export function FolderPicture({
  papers,
  width,
  lifted = false,
}: FolderPictureProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const lift = useAnimatedValue(0)

  useEffect(
    function liftPapers() {
      if (isMotionReduced) {
        lift.setValue(0)
        return
      }

      const lifting = Animated.spring(lift, {
        toValue: Number(lifted),
        speed: 24,
        bounciness: 5,
        useNativeDriver: canUseNativeDriver(),
      })

      lifting.start()

      return function stopLifting() {
        lifting.stop()
      }
    },
    [isMotionReduced, lift, lifted],
  )

  const height = width * FOLDER_RATIO
  const corner = Math.max(width * 0.08, 3)
  const risen = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width * PAPER_LIFT],
  })

  const tabSize = {
    top: height * 0.1,
    width: width * 0.42,
    height: height * 0.3,
    borderTopStartRadius: corner,
    borderTopEndRadius: corner,
  }
  const backSize = {
    top: height * 0.19,
    borderRadius: corner,
    borderTopStartRadius: 0,
  }
  const frontSize = { top: height * 0.44, borderRadius: corner }

  return (
    <View style={{ width, height }}>
      <View style={[styles.back, tabSize]} />
      <View style={[styles.back, styles.wide, backSize]} />

      {papers.map(function showPaper(paper, position) {
        const place = readPaperPlace(position, papers.length)
        const paperSize = {
          start: place.start * width,
          top: place.top * height,
          width: PAPER_WIDTH * width,
          height: PAPER_HEIGHT * width,
          borderRadius: Math.max(width * 0.035, 1.5),
        }

        return (
          <Animated.View
            key={paper.id}
            style={[
              styles.paper,
              paperSize,
              {
                transform: [{ translateY: risen }, { rotate: place.turn }],
              },
            ]}
          >
            {paper.picture}
            {paper.picture == null && <PaperLines width={width} />}
          </Animated.View>
        )
      })}

      <View style={[styles.front, styles.wide, frontSize]} />
    </View>
  )
}

interface PaperLinesProps {
  width: number
}

function PaperLines({ width }: PaperLinesProps) {
  const styles = useStyles(createStyles)
  const lineHeight = Math.max(width * 0.025, 1)
  const paperPadding = {
    gap: width * 0.035,
    padding: width * 0.055,
  }

  return (
    <View style={paperPadding}>
      <View style={[styles.line, styles.shortLine, { height: lineHeight }]} />
      <View style={[styles.line, { height: lineHeight }]} />
      <View style={[styles.line, { height: lineHeight }]} />
    </View>
  )
}

interface FilePictureProps {
  file: BrowserEntry
  width: number
}

// The photo itself where the app has one, or a sheet with its kind.
export function FilePicture({ file, width }: FilePictureProps) {
  const styles = useStyles(createStyles)
  const height = width * FOLDER_RATIO

  if (file.picture == null) {
    const iconSide = Math.min(width, 56)

    return (
      <View style={[styles.iconPlace, { width, height }]}>
        <FileIcon
          entrance="none"
          height={iconSide}
          kind={pickKnownKind(file)}
          width={iconSide}
        />
      </View>
    )
  }

  const frameSize = {
    width,
    height,
    borderRadius: Math.max(width * 0.08, 4),
  }

  return <View style={[styles.photo, frameSize]}>{file.picture}</View>
}

function pickKnownKind(file: BrowserEntry): string {
  if (listFileIconKinds().includes(file.kind)) {
    return file.kind
  }

  return 'txt'
}

function readPaperPlace(position: number, paperCount: number): PaperPlace {
  if (paperCount == 1) {
    return { start: 0.29, top: 0.05, turn: '-3deg' }
  }

  switch (position) {
    case 0:
      return { start: 0.07, top: 0.07, turn: '-7deg' }

    case 1:
      return { start: 0.5, top: 0.08, turn: '6deg' }

    default:
      return { start: 0.29, top: 0, turn: '1deg' }
  }
}

const PAPER = '#ffffff'
const PAPER_LINE = '#d6d6db'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wide: {
      start: 0,
      end: 0,
      bottom: 0,
    },
    back: {
      position: 'absolute',
      backgroundColor: design.switchTrack,
    },
    front: {
      position: 'absolute',
      borderTopWidth: 1,
      borderTopColor: design.background,
      backgroundColor: design.secondaryPressed,
      boxShadow: '0 -1px 3px rgba(0, 0, 0, 0.12)',
    },
    paper: {
      position: 'absolute',
      overflow: 'hidden',
      backgroundColor: PAPER,
      boxShadow: '0 0.5px 2px rgba(0, 0, 0, 0.28)',
    },
    line: {
      borderRadius: 1,
      backgroundColor: PAPER_LINE,
    },
    shortLine: {
      width: '60%',
    },
    photo: {
      overflow: 'hidden',
      backgroundColor: design.secondary,
    },
    iconPlace: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
