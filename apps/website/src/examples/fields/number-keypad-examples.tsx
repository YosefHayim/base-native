import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { NumberKeypad } from 'touchmade/number-keypad'

import copy from '@/copy/number-keypad.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface CodeDotsProps {
  digitCount: number
}

export function NumberKeypadExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.codesNote} title={copy.codesTitle}>
        <ExampleCase api={copy.unlockApi} name={copy.unlockName} span="half">
          <UnlockExample />
        </ExampleCase>

        <ExampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <View style={styles.sample}>
            <CodeDots digitCount={0} />
            <Text style={styles.line}>{copy.lockedLine}</Text>
            <NumberKeypad disabled={true} entrance="none" kind="code" />
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.amountsNote} title={copy.amountsTitle}>
        <ExampleCase api={copy.commaApi} name={copy.commaName} span="half">
          <DecimalCommaExample />
        </ExampleCase>

        <ExampleCase api={copy.wholeApi} name={copy.wholeName} span="half">
          <PointsExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <NumberKeypad entrance="none" size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <NumberKeypad entrance="none" size="lg" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function UnlockExample() {
  const [code, setCode] = useState('')
  const [message, setMessage] = useState(copy.unlockAsk)
  const [isUnlocked, setIsUnlocked] = useState(false)

  function checkCode(typedCode: string) {
    if (typedCode == UNLOCK_CODE) {
      setIsUnlocked(true)
      setMessage(copy.unlockDone)
      return
    }

    setCode('')
    setMessage(copy.unlockWrong)
  }

  function unlockWithFace() {
    checkCode(UNLOCK_CODE)
  }

  function lockAgain() {
    setCode('')
    setIsUnlocked(false)
    setMessage(copy.unlockAsk)
  }

  return (
    <View style={styles.sample}>
      <CodeDots digitCount={code.length} />
      <Text accessibilityLiveRegion="polite" style={styles.line}>
        {message}
      </Text>

      {isUnlocked && (
        <Button entrance="none" label={copy.lockAgain} onPress={lockAgain} />
      )}

      {isUnlocked == false && (
        <NumberKeypad
          entrance="none"
          extraKey={{
            label: copy.unlockFace,
            icon: <FaceMark />,
            onPress: unlockWithFace,
          }}
          kind="code"
          maxLength={UNLOCK_CODE.length}
          onComplete={checkCode}
          onValueChange={setCode}
          value={code}
        />
      )}
    </View>
  )
}

function CodeDots({ digitCount }: CodeDotsProps) {
  const typedWords = copy.unlockDigits.replace('{count}', String(digitCount))

  return (
    <View
      accessibilityLabel={typedWords}
      accessible={true}
      role="img"
      style={styles.dots}
    >
      {[1, 2, 3, 4].map(function showDot(place) {
        return (
          <View
            key={place}
            style={[styles.dot, place <= digitCount && styles.filledDot]}
          />
        )
      })}
    </View>
  )
}

function FaceMark() {
  return (
    <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
      <Path
        d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M9 15c1.8 1.4 4.2 1.4 6 0"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

function DecimalCommaExample() {
  const [amount, setAmount] = useState('12.5')
  const shownAmount = amount.replace('.', ',')

  return (
    <View style={styles.sample}>
      <Text style={styles.number}>{`${shownAmount} €`}</Text>
      <Text style={styles.line}>{copy.commaLine}</Text>
      <NumberKeypad
        decimalSign=","
        entrance="none"
        maxLength={5}
        onValueChange={setAmount}
        value={amount}
      />
    </View>
  )
}

function PointsExample() {
  const [points, setPoints] = useState('200')

  function spendAll() {
    setPoints('850')
  }

  return (
    <View style={styles.sample}>
      <Text style={styles.number}>{points}</Text>
      <Text style={styles.line}>{copy.wholeLine}</Text>
      <NumberKeypad
        entrance="none"
        extraKey={{ label: copy.wholeKey, onPress: spendAll }}
        maxLength={3}
        onValueChange={setPoints}
        value={points}
      />
    </View>
  )
}

const UNLOCK_CODE = '2580'

const styles = StyleSheet.create({
  sample: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  number: {
    minHeight: 40,
    color: design.foreground,
    fontSize: 32,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  dots: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  dot: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: design.mutedForeground,
    borderRadius: 7,
  },
  filledDot: {
    borderColor: design.primary,
    backgroundColor: design.primary,
  },
})
