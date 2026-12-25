import { theme } from 'base-native/theme'
import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import copy from '../copy/home.json'
import { CodeBox, CodeText } from '../docs/code-box'
import { docsColors, pickCodeFont } from '../docs/docs-colors'
import { HoverLink } from '../docs/hover-link'
import { firstStay } from './first-stay'
import { type StayFileName, stayFiles, writeUsageCode } from './stay-files'
import { StayScreen } from './stay-screen'

const windowWidthForThreeColumns = 1080

interface FileRowProps {
  fileName: StayFileName
  isChosen: boolean
  onChoose: (fileName: StayFileName) => void
}

export function StayScene() {
  const [stay, setStay] = useState(firstStay)
  const [chosenFile, setChosenFile] = useState<StayFileName>('calendar.tsx')

  const viewport = useWindowDimensions()
  const isStacked = viewport.width < windowWidthForThreeColumns

  const shownFile = stayFiles.find(function isChosenFile(file) {
    return file.fileName == chosenFile
  })

  function showFile(file: { fileName: StayFileName }) {
    return (
      <FileRow
        key={file.fileName}
        fileName={file.fileName}
        isChosen={file.fileName == chosenFile}
        onChoose={setChosenFile}
      />
    )
  }

  return (
    <View style={[looks.scene, isStacked && looks.stackedScene]}>
      <View style={[looks.files, isStacked && looks.stackedColumn]}>
        <Text style={looks.folder}>{copy.filesTitle}</Text>
        <View style={[looks.fileList, isStacked && looks.fileRowList]}>
          {stayFiles.map(showFile)}
        </View>
        <Text style={looks.hint}>{copy.chosenFileLine}</Text>
      </View>

      <StayScreen
        markedFile={chosenFile}
        stay={stay}
        onFileHover={setChosenFile}
        onStayChange={setStay}
      />

      {shownFile != null && (
        <View style={[looks.code, isStacked && looks.stackedColumn]}>
          <Text style={looks.codeTitle}>{shownFile.fileName}</Text>

          <View style={looks.usage}>
            <CodeText sample={writeUsageCode(chosenFile, stay)} />
          </View>

          <CodeBox sample={`npx base-native add ${shownFile.controlName}`} />

          <HoverLink
            href={shownFile.href}
            hoveredStyle={looks.hoveredOpenLink}
            style={looks.openLink}
          >
            <Text style={looks.openLinkLabel}>{copy.openControl}</Text>
          </HoverLink>
        </View>
      )}
    </View>
  )
}

function FileRow({ fileName, isChosen, onChoose }: FileRowProps) {
  function handleChoose() {
    onChoose(fileName)
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={[looks.file, isChosen && looks.chosenFile]}
      onHoverIn={handleChoose}
      onPress={handleChoose}
    >
      <Text style={[looks.fileName, isChosen && looks.chosenFileName]}>
        {fileName}
      </Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  scene: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 48,
    width: '100%',
    paddingHorizontal: 56,
    paddingVertical: 32,
    borderRadius: 28,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  stackedScene: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 28,
    paddingHorizontal: 16,
    paddingVertical: 28,
  },
  files: {
    width: 220,
    gap: 14,
  },
  stackedColumn: {
    width: '100%',
    maxWidth: 420,
  },
  folder: {
    color: theme.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    paddingHorizontal: 12,
  },
  fileList: {
    gap: 2,
  },
  fileRowList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  file: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  chosenFile: {
    backgroundColor: docsColors.accentSoft,
  },
  fileName: {
    color: theme.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: 14,
  },
  chosenFileName: {
    color: docsColors.accent,
    fontWeight: '600',
  },
  hint: {
    maxWidth: 200,
    paddingHorizontal: 12,
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  code: {
    width: 330,
    alignItems: 'stretch',
    gap: 14,
  },
  codeTitle: {
    color: docsColors.accent,
    fontFamily: pickCodeFont(),
    fontSize: 14,
    fontWeight: '600',
  },
  usage: {
    minHeight: 200,
  },
  openLink: {
    alignSelf: 'flex-start',
    marginStart: -10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radiusMedium,
  },
  hoveredOpenLink: {
    backgroundColor: docsColors.accentSoft,
  },
  openLinkLabel: {
    color: docsColors.accent,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
