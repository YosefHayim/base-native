import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { Entrance, type EntrancePreset } from 'base-native/entrance'
import { type ReactNode, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '@/copy/entrance.json'
import { docsColors } from '@/docs/docs-colors'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function EntrancePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <SampleCase api={copy.dropApi} name={copy.dropName} span="half">
          <PlayedAgain preset="drop" style={looks.sheet}>
            <Text style={looks.title}>{copy.dropTitle}</Text>
            <Text style={looks.line}>{copy.dropLine}</Text>
          </PlayedAgain>
        </SampleCase>

        <SampleCase api={copy.unfoldApi} name={copy.unfoldName} span="half">
          <PlayedAgain preset="unfold" style={looks.sheet}>
            {copy.unfoldChoices.map(function showChoice(choice) {
              return (
                <Text key={choice} style={looks.choice}>
                  {choice}
                </Text>
              )
            })}
          </PlayedAgain>
        </SampleCase>

        <SampleCase api={copy.stampApi} name={copy.stampName} span="half">
          <PlayedAgain
            alreadyThere={<Text style={looks.line}>{copy.stampLine}</Text>}
            preset="stamp"
            style={looks.stamp}
          >
            <Text style={looks.stampWord}>{copy.stampWord}</Text>
          </PlayedAgain>
        </SampleCase>

        <SampleCase api={copy.readingApi} name={copy.readingName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <PlayedAgain preset="slide-start" style={looks.sheet}>
              <Text style={looks.title}>{copy.readingSender}</Text>
              <Text style={looks.line}>{copy.readingWords}</Text>
            </PlayedAgain>
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

interface PlayedAgainProps {
  preset: EntrancePreset
  style: StyleProp<ViewStyle>
  alreadyThere?: ReactNode
  children: ReactNode
}

function PlayedAgain({
  preset,
  style,
  alreadyThere,
  children,
}: PlayedAgainProps) {
  const [playCount, setPlayCount] = useState(0)

  function playAgain() {
    setPlayCount(playCount + 1)
  }

  return (
    <View style={looks.example}>
      <View style={looks.place}>
        {alreadyThere}
        <Entrance key={playCount} preset={preset} style={style}>
          {children}
        </Entrance>
      </View>
      <Button
        entrance="none"
        label={copy.playAgain}
        size="sm"
        variant="ghost"
        onPress={playAgain}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  example: {
    alignItems: 'center',
    gap: 14,
  },
  // As high as the highest example, so the buttons stand in one line.
  place: {
    minHeight: 110,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  sheet: {
    width: 248,
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  title: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13.5,
    lineHeight: 20,
  },
  choice: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 26,
  },
  stamp: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: docsColors.accent,
    borderRadius: 8,
  },
  stampWord: {
    color: docsColors.accent,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
})
