import { type AppDesign, design } from 'base-native/design'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import {
  type CodePiece,
  type CodeTone,
  readCodePieces,
} from '@/docs/code-pieces'
import { docsColors, pickCodeFont } from '@/docs/docs-colors'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { FrontSection } from './front-section'
import { OwnSwitch } from './own-switch'
import { ShownDesign } from './shown-design'
import { mediumWindow, narrowWindow } from './window-widths'

const openFile = 'switch.tsx'

// What the command copies: the switch and the files it imports.
const copiedFiles = [
  openFile,
  'brand-colors.ts',
  'entrance.tsx',
  'native-driver.ts',
  'shared-direction.ts',
  'design.ts',
  'design-color-sheet.tsx',
  'design-color-sheet.web.tsx',
  'design-provider.tsx',
  'use-reduced-motion.ts',
]

const firstTrackWidth = 36
const trackWidths = [firstTrackWidth, 48, 64]

// The real lines of switch.tsx that decide its size.
function writeTrackCode(trackWidth: number) {
  return `const SLIDE_MILLISECONDS = 180
const TOUCH_MARGIN = 12

const TRACK_WIDTH = ${trackWidth}
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    track: {
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: design.switchInset,
      backgroundColor: design.switchTrack,
    },
    trackMedium: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT,
    },`
}

interface OwnTheFileProps {
  shownDesign: AppDesign
}

export function OwnTheFile({ shownDesign }: OwnTheFileProps) {
  const [trackWidth, setTrackWidth] = useState(firstTrackWidth)
  const [isOn, setIsOn] = useState(true)

  return (
    <FrontSection
      line={copy.fileLine}
      name="file"
      title={copy.fileTitle}
      titleEnd={copy.fileTitleEnd}
    >
      <WindowBox
        id="front-file-panel"
        style={looks.panel}
        windowLooks={panelLooks}
      >
        <WindowBox
          id="front-file-names"
          style={looks.files}
          windowLooks={filesLooks}
        >
          <Text style={[looks.code, looks.command]}>{copy.fileCommand}</Text>
          <Text style={looks.folder}>{copy.fileFolder}</Text>
          {copiedFiles.map(showFileName)}
        </WindowBox>

        <WindowBox
          id="front-file-code"
          style={looks.codeSide}
          windowLooks={codeSideLooks}
        >
          <ScrollView horizontal>
            <Text style={[looks.code, looks.codeLines]}>
              {readCodePieces(writeTrackCode(trackWidth)).map(showCodePiece)}
            </Text>
          </ScrollView>
        </WindowBox>

        <WindowBox
          id="front-file-stage"
          style={looks.stage}
          windowLooks={stageLooks}
        >
          <View style={looks.switchPlace}>
            <View style={looks.largeSwitch}>
              <ShownDesign design={shownDesign}>
                <OwnSwitch
                  checked={isOn}
                  label={copy.fileSwitch}
                  trackWidth={trackWidth}
                  onCheckedChange={setIsOn}
                />
              </ShownDesign>
            </View>
          </View>

          <View
            accessibilityLabel={copy.fileSetting}
            role="group"
            style={looks.widths}
          >
            <Text style={[looks.code, looks.setting]}>{copy.fileSetting}</Text>
            {trackWidths.map(function showWidth(width) {
              const isChosen = width == trackWidth

              return (
                <Pressable
                  key={width}
                  accessibilityRole="button"
                  aria-pressed={isChosen}
                  style={[looks.width, isChosen && looks.chosenWidth]}
                  onPress={function chooseWidth() {
                    setTrackWidth(width)
                  }}
                >
                  <Text
                    style={[
                      looks.widthLabel,
                      isChosen && looks.chosenWidthLabel,
                    ]}
                  >
                    {width}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </WindowBox>
      </WindowBox>
    </FrontSection>
  )
}

function showFileName(fileName: string) {
  const isOpen = fileName == openFile

  return (
    <View key={fileName} style={[looks.file, isOpen && looks.openFile]}>
      <Text style={[looks.code, isOpen && looks.openFileName]}>{fileName}</Text>
    </View>
  )
}

function showCodePiece(piece: CodePiece) {
  return (
    <Text key={piece.start} style={pickToneLook(piece.tone)}>
      {piece.letters}
    </Text>
  )
}

function pickToneLook(tone: CodeTone) {
  switch (tone) {
    case 'keyword':
      return looks.keyword

    case 'string':
      return looks.string

    case 'component':
      return looks.component

    default:
      return null
  }
}

const looks = StyleSheet.create({
  panel: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  code: {
    color: design.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    lineHeight: 22,
  },
  files: {
    width: 260,
    paddingHorizontal: 16,
    paddingVertical: 24,
    borderEndWidth: 1,
    borderEndColor: docsColors.hairline,
  },
  command: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    color: design.foreground,
  },
  folder: {
    paddingHorizontal: 10,
    paddingTop: 18,
    paddingBottom: 6,
    color: docsColors.faint,
    fontSize: 13,
    fontWeight: '500',
  },
  file: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  openFile: {
    backgroundColor: docsColors.fill,
  },
  openFileName: {
    color: design.foreground,
  },
  codeSide: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 32,
    paddingVertical: 28,
  },
  codeLines: {
    color: design.foreground,
  },
  keyword: {
    color: design.mutedForeground,
  },
  string: {
    color: docsColors.codeText,
  },
  component: {
    color: docsColors.codeName,
  },
  stage: {
    width: 340,
    alignItems: 'center',
    padding: 24,
    borderStartWidth: 1,
    borderColor: docsColors.hairline,
    backgroundColor: docsColors.page,
  },
  switchPlace: {
    flex: 1,
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  largeSwitch: {
    transform: [{ scale: 3 }],
  },
  widths: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  setting: {
    marginEnd: 8,
  },
  width: {
    minWidth: 40,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  chosenWidth: {
    backgroundColor: docsColors.fill,
  },
  widthLabel: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  chosenWidthLabel: {
    color: design.foreground,
  },
})

const panelLooks: WindowLook[] = [
  { below: narrowWindow, look: { flexDirection: 'column' } },
]

const filesLooks: WindowLook[] = [
  { below: mediumWindow, look: { display: 'none' } },
]

const codeSideLooks: WindowLook[] = [
  {
    below: narrowWindow,
    look: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', padding: 20 },
  },
]

const stageLooks: WindowLook[] = [
  { below: mediumWindow, look: { width: 300 } },
  {
    below: narrowWindow,
    look: { width: 'auto', borderStartWidth: 0, borderTopWidth: 1 },
  },
]
