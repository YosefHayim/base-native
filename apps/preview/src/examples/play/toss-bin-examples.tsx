import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { TossBin, type TossBinThing } from 'touchmade/toss-bin'

import copy from '@/copy/toss-bin.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TossBinExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <TossBin
            defaultTossedIds={['draft', 'list']}
            style={styles.bin}
            things={copy.defaultThings}
          />
        </ExampleCase>

        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <TossBin
            renderThing={showPhoto}
            style={styles.bin}
            things={copy.ownThings}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <MailToClear />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <TossBin style={styles.bin} things={copy.longThings} />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <TossBin disabled style={styles.bin} things={copy.disabledThings} />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.bin}>
            <DirectionProvider direction="rtl" entrance="none">
              <TossBin words={hebrewWords} things={copy.rtlThings} />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function MailToClear() {
  const [tossedIds, setTossedIds] = useState<readonly string[]>([])

  function undoAll() {
    setTossedIds([])
  }

  return (
    <View style={[styles.bin, styles.withButton]}>
      <TossBin
        onTossedIdsChange={setTossedIds}
        things={copy.appThings}
        tossedIds={tossedIds}
      />

      <Button
        disabled={tossedIds.length == 0}
        entrance="none"
        label={copy.appUndo}
        onPress={undoAll}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const hebrewWords = {
  emptyBin: copy.rtlEmptyBin,
  countInBin(count: number) {
    return `${copy.rtlCount} ${count}`
  },
  toss(name: string) {
    return `${copy.rtlToss} ${name}`
  },
  takeBack(name: string) {
    return `${copy.rtlTakeBack} ${name}`
  },
}

function showPhoto({ id, name, detail }: TossBinThing) {
  return (
    <View style={styles.photo}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={styles.landscape}
        viewBox="0 0 160 96"
        width="100%"
      >
        <Defs>
          <LinearGradient id={`toss-bin-sky-${id}`} x1="0" x2="0" y1="0" y2="1">
            <Stop offset={0} stopColor="#7f9bb8" />
            <Stop offset={1} stopColor="#e9c9a3" />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#toss-bin-sky-${id})`} height={96} width={160} />
        <Path d="M0 62C30 52 52 66 84 58s52-10 76-2v40H0z" fill="#4f6b74" />
        <Path d="M0 78c34-8 60 4 94-2s46-2 66 0v20H0z" fill="#2f4550" />
      </Svg>
      <View style={styles.photoWords}>
        <Text numberOfLines={1} style={styles.photoName}>
          {name}
        </Text>
        <Text style={styles.photoSize}>{detail}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bin: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  withButton: {
    alignItems: 'center',
    gap: 16,
  },
  photo: {
    height: 84,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    borderRadius: 10,
  },
  landscape: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  photoWords: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: design.scrim,
  },
  photoName: {
    color: design.viewerInk,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  photoSize: {
    color: design.viewerInk,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    lineHeight: 15,
  },
})
