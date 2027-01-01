import { StyleSheet, View } from 'react-native'
import Svg, { Circle, G, Path, Rect, Text } from 'react-native-svg'
import type {
  IdentityDocument,
  IdentityShot,
} from 'touchmade/identity-check-screen'

import copy from '@/components/screens/identity-check-screen/words.json'

interface IdentitySceneProps {
  shot: IdentityShot
  documentKind: IdentityDocument['kind']
  // Held too far to the right, so a corner is missing.
  isCut?: boolean
}

// What a phone's camera would see. The country, the documents and the person
// are invented.
export function IdentityScene({
  shot,
  documentKind,
  isCut = false,
}: IdentitySceneProps) {
  if (shot == 'selfie') {
    return (
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 400 400"
        width="100%"
      >
        <Rect fill={scene.wall} height={400} width={400} />
        <Path d="M0 0h118v400H0z" fill={scene.window} />
        <Path d="M112 0h8v400h-8zM0 190h118v7H0z" fill={scene.windowFrame} />
        <Path d="M318 400V262h82v138z" fill={scene.shelf} />
        <Path
          d="M352 262c-22-38-20-70-4-96 10 28 12 58 10 96zM360 262c0-34 8-58 32-72-2 32-10 54-26 72z"
          fill={scene.plant}
        />
        <Path d="M108.800 313h182.400v87H108.800z" fill={person.shirt} />
        <G transform="translate(80 74) scale(2.4)">
          <Portrait />
        </G>
      </Svg>
    )
  }

  let ratio = CARD_RATIO

  if (documentKind == 'page') {
    ratio = PAGE_RATIO
  }

  return (
    <View style={styles.table}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={styles.grain}
        viewBox="0 0 360 400"
        width="100%"
      >
        <Path d={GRAIN} fill="none" stroke={scene.grain} strokeWidth={1.5} />
      </Svg>

      <View
        style={[
          styles.document,
          { aspectRatio: ratio },
          isCut && styles.cutDocument,
        ]}
      >
        {documentKind == 'page' && (
          <Svg height="100%" viewBox="0 0 317 223" width="100%">
            <G fontFamily="Helvetica">
              <PassportPage />
            </G>
          </Svg>
        )}
        {documentKind == 'card' && (
          <Svg height="100%" viewBox="0 0 317 200" width="100%">
            <G fontFamily="Helvetica">
              {shot == 'front' && <LicenceFront />}
              {shot == 'back' && <LicenceBack />}
            </G>
          </Svg>
        )}
      </View>
    </View>
  )
}

function LicenceFront() {
  const { licence } = copy.drawn

  return (
    <>
      <Rect fill={paper.licence} height={200} width={317} />
      <Path d={WAVES} fill="none" stroke={paper.waves} strokeWidth={1} />
      <Rect fill={paper.band} height={34} width={317} />
      <Text fill={paper.light} fontSize={13} fontWeight="700" x={16} y={22}>
        {licence.title}
      </Text>
      <Text
        fill={paper.light}
        fontSize={11}
        fontWeight="600"
        textAnchor="end"
        x={301}
        y={22}
      >
        {copy.drawn.specimen}
      </Text>

      <Rect fill={paper.photo} height={112} rx={4} width={88} x={16} y={50} />
      <G transform="translate(10 62)">
        <Portrait />
      </G>

      {licence.lines.map(function showLine({ label, words }, lineNumber) {
        const top = 58 + lineNumber * 28

        return (
          <G key={label}>
            <Text fill={paper.quiet} fontSize={8} x={122} y={top}>
              {label}
            </Text>
            <Text
              fill={paper.ink}
              fontSize={13}
              fontWeight="600"
              x={122}
              y={top + 14}
            >
              {words}
            </Text>
          </G>
        )
      })}

      <Path
        d="M22 184c8-14 13-13 12-2 6-10 11-9 11 0 7-9 12-8 14-1 8-6 15-6 24-2"
        fill="none"
        stroke={paper.ink}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <Circle cx={284} cy={172} fill="none" r={14} stroke={paper.band} />
      <Path d="M284 162l9 16h-18z" fill={paper.band} />
    </>
  )
}

function LicenceBack() {
  return (
    <>
      <Rect fill={paper.licence} height={200} width={317} />
      <Path d={WAVES} fill="none" stroke={paper.waves} strokeWidth={1} />
      <Rect fill={paper.ink} height={36} width={317} y={20} />

      {copy.drawn.licence.kinds.map(function showKind(kind, kindNumber) {
        const top = 82 + kindNumber * 24

        return (
          <G key={kind.name}>
            <Text
              fill={paper.ink}
              fontSize={12}
              fontWeight="700"
              x={18}
              y={top}
            >
              {kind.name}
            </Text>
            <Text fill={paper.ink} fontSize={11} x={52} y={top}>
              {kind.dates}
            </Text>
            <Path
              d={`M18 ${top + 7}h168`}
              stroke={paper.quiet}
              strokeWidth={0.6}
            />
          </G>
        )
      })}

      <Rect fill={paper.light} height={78} width={92} x={208} y={72} />
      <Path d={BARS} fill={paper.ink} />
      <Text fill={paper.quiet} fontSize={9} x={18} y={184}>
        {copy.drawn.invented}
      </Text>
    </>
  )
}

function PassportPage() {
  const { passport } = copy.drawn

  return (
    <>
      <Rect fill={paper.passport} height={223} width={317} />
      <Path d={WAVES} fill="none" stroke={paper.waves} strokeWidth={1} />
      <Text fill={paper.ink} fontSize={13} fontWeight="700" x={16} y={26}>
        {passport.title}
      </Text>
      <Text
        fill={paper.quiet}
        fontSize={11}
        fontWeight="600"
        textAnchor="end"
        x={301}
        y={26}
      >
        {copy.drawn.specimen}
      </Text>
      <Rect fill={paper.photo} height={112} rx={4} width={88} x={16} y={42} />
      <G transform="translate(10 54)">
        <Portrait />
      </G>

      {passport.lines.map(function showLine({ label, words }, lineNumber) {
        const top = 52 + lineNumber * 28

        return (
          <G key={label}>
            <Text fill={paper.quiet} fontSize={8} x={122} y={top}>
              {label}
            </Text>
            <Text
              fill={paper.ink}
              fontSize={13}
              fontWeight="600"
              x={122}
              y={top + 14}
            >
              {words}
            </Text>
          </G>
        )
      })}

      <Rect fill={paper.light} height={52} width={317} y={171} />
      {passport.codes.map(function showCode(code, codeNumber) {
        return (
          <Text
            fill={paper.ink}
            fontFamily="monospace"
            fontSize={12}
            key={code}
            textLength={285}
            x={16}
            y={192 + codeNumber * 18}
          >
            {code}
          </Text>
        )
      })}
    </>
  )
}

// The same invented person on the documents and in front of the camera. She
// stands in a box of 100 by 100.
function Portrait() {
  return (
    <G>
      <Path
        d="M27 44C25 20 36 7 51 7s25 13 23 36c-1 14 2 20 5 27H23c4-8 5-14 4-26z"
        fill={person.hair}
      />
      <Path d="M42 60h17v18H42z" fill={person.shade} />
      <Path
        d="M12 100c2-17 14-23 30-26 5 6 13 6 17 0 16 3 27 9 29 26z"
        fill={person.shirt}
      />
      <Path
        d="M34 38c0-14 7-20 16.500-20S67 24 67 38c0 17-8 29-16.500 29S34 55 34 38z"
        fill={person.skin}
      />
      <Path
        d="M33 40c1-14 10-21 23-24 6 4 10 11 12 22 3-18-3-28-17-28S30 21 33 40z"
        fill={person.hair}
      />
      <Path
        d="M40 38c2-1.500 5-1.500 7 0M54 38c2-1.500 5-1.500 7 0M50.500 42l-1.500 7h3"
        fill="none"
        stroke={person.line}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.3}
      />
      <Circle cx={43.5} cy={41.5} fill={person.line} r={1.5} />
      <Circle cx={57.5} cy={41.5} fill={person.line} r={1.5} />
      <Path
        d="M45 56c3.500 2.600 8 2.600 11 0"
        fill="none"
        stroke={person.mouth}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </G>
  )
}

const CARD_RATIO = 85.6 / 54
const PAGE_RATIO = 125 / 88

const GRAIN =
  'M-10 40c90 14 180-16 380 4M-10 96c120-10 220 18 380 2M-10 150c70 10 210 6 380-8M-10 214c130 12 230-10 380 6M-10 268c100-12 240 12 380-2M-10 322c90 8 200-14 380 4M-10 372c120-6 230 10 380-4'
const WAVES =
  'M0 60c60-30 110 30 170 0s100-30 150 0M0 84c60-30 110 30 170 0s100-30 150 0M0 108c60-30 110 30 170 0s100-30 150 0M0 132c60-30 110 30 170 0s100-30 150 0M0 156c60-30 110 30 170 0s100-30 150 0M0 180c60-30 110 30 170 0s100-30 150 0'
const BARS =
  'M216 80h4v62h-4zM223 80h2v62h-2zM229 80h6v62h-6zM238 80h2v62h-2zM243 80h4v62h-4zM251 80h2v62h-2zM256 80h2v62h-2zM262 80h5v62h-5zM270 80h2v62h-2zM276 80h4v62h-4zM284 80h2v62h-2zM289 80h3v62h-3z'

// A real room, paper and skin keep their colors in the dark.
const scene = {
  wall: '#cfc9c0',
  window: '#eef0ee',
  windowFrame: '#b9b2a7',
  shelf: '#a89a88',
  plant: '#6f8068',
  table: '#8a7461',
  grain: '#7d6856',
}

const paper = {
  licence: '#e6ecea',
  passport: '#ece8e1',
  photo: '#cdd6d6',
  band: '#3f5f66',
  waves: '#cfdbd9',
  ink: '#22282b',
  quiet: '#6a7478',
  light: '#fbfbf9',
}

const person = {
  hair: '#3b2c26',
  skin: '#d9a888',
  shade: '#c08f70',
  shirt: '#4c6470',
  line: '#3b2c26',
  mouth: '#a3594d',
}

const styles = StyleSheet.create({
  table: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    overflow: 'hidden',
    backgroundColor: scene.table,
  },
  grain: {
    position: 'absolute',
    top: 0,
    start: 0,
  },
  document: {
    width: '100%',
    maxWidth: 388,
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.28)',
    transform: [{ rotate: '-0.8deg' }],
  },
  cutDocument: {
    transform: [{ translateX: 44 }, { translateY: -26 }, { rotate: '3deg' }],
  },
})
