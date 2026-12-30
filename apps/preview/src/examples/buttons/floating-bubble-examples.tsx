import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FloatingBubble } from 'touchmade/floating-bubble'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/floating-bubble.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface StageProps {
  children: ReactNode
}

export function FloatingBubbleExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <Stage>
            <FloatingBubble
              defaultValue={{ side: 'end', height: 0.5 }}
              label={copy.help}
            >
              <Icon color="primaryForeground" name="help" />
            </FloatingBubble>
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.countApi} name={copy.countName} span="half">
          <Stage>
            <FloatingBubble
              count={12}
              defaultValue={{ side: 'start', height: 0.5 }}
              label={copy.messages}
              size="lg"
            >
              <Icon color="primaryForeground" name="chat" />
            </FloatingBubble>
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <Stage>
            <FloatingBubble
              defaultValue={{ side: 'end', height: 0.5 }}
              hasDot
              label={copy.record}
              size="sm"
              variant="outline"
            >
              <Icon
                color="foreground"
                height={18}
                name="microphone"
                width={18}
              />
            </FloatingBubble>
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.barApi} name={copy.barName} span="half">
          <BubbleOverBar />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// A bar comes up from below, and the bubble makes room for it.
function BubbleOverBar() {
  const [isBarShown, setIsBarShown] = useState(true)
  let buttonLabel = copy.showBar
  let coveredBelow = 0

  if (isBarShown) {
    buttonLabel = copy.hideBar
    coveredBelow = BAR_HEIGHT
  }

  function toggleBar() {
    setIsBarShown(isBarShown == false)
  }

  return (
    <Stage>
      <Button
        entrance="none"
        label={buttonLabel}
        onPress={toggleBar}
        size="sm"
        style={styles.barButton}
        variant="outline"
      />

      {isBarShown && (
        <View style={styles.bar}>
          <Text style={styles.barWords}>{copy.barWords}</Text>
        </View>
      )}

      <FloatingBubble
        defaultValue={{ side: 'end', height: 1 }}
        insets={{ bottom: coveredBelow }}
        label={copy.cart}
      >
        <Icon color="primaryForeground" name="cart" />
      </FloatingBubble>
    </Stage>
  )
}

function Stage({ children }: StageProps) {
  return <View style={styles.stage}>{children}</View>
}

const BAR_HEIGHT = 56

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    height: 180,
    overflow: 'hidden',
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  barButton: {
    alignSelf: 'flex-start',
    margin: 12,
  },
  bar: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    height: BAR_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: design.border,
    backgroundColor: design.background,
  },
  barWords: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
