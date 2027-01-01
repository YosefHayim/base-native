import { type ReactNode, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { Entrance, type EntrancePreset } from 'touchmade/entrance'

import copy from '@/copy/entrance.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { docsColors } from '@/docs/theme/docs-colors'

export function EntranceExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <ExampleCase api={copy.dropApi} name={copy.dropName} span="half">
          <PlayedAgain preset="drop" style={styles.sheet}>
            <Text style={styles.title}>{copy.dropTitle}</Text>
            <Text style={styles.line}>{copy.dropLine}</Text>
          </PlayedAgain>
        </ExampleCase>

        <ExampleCase api={copy.unfoldApi} name={copy.unfoldName} span="half">
          <PlayedAgain preset="unfold" style={styles.sheet}>
            {copy.unfoldChoices.map(function showChoice(choice) {
              return (
                <Text key={choice} style={styles.choice}>
                  {choice}
                </Text>
              )
            })}
          </PlayedAgain>
        </ExampleCase>

        <ExampleCase api={copy.stampApi} name={copy.stampName} span="half">
          <PlayedAgain
            alreadyThere={<Text style={styles.line}>{copy.stampLine}</Text>}
            preset="stamp"
            style={styles.stamp}
          >
            <Text style={styles.stampWord}>{copy.stampWord}</Text>
          </PlayedAgain>
        </ExampleCase>

        <ExampleCase api={copy.readingApi} name={copy.readingName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <PlayedAgain preset="slide-start" style={styles.sheet}>
              <Text style={styles.title}>{copy.readingSender}</Text>
              <Text style={styles.line}>{copy.readingWords}</Text>
            </PlayedAgain>
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
    <View style={styles.example}>
      <View style={styles.place}>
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

const styles = StyleSheet.create({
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
