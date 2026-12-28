import { useEffect, useState } from 'react'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

interface FilmFrameProps {
  // Of the film, which is as long as FILM_SECONDS.
  seconds: number
}

export const FILM_SECONDS = 24

// The part worth keeping, with a moment before and after the leap.
export const BEST_PART = { start: 7.5, end: 15 }

// The dolphin is above the water in between.
const LEAP = { start: 9, end: 13 }

const FILM_FRAME_RATE = 24
const HORIZON = 98

export function drawFilmFrame(seconds: number) {
  return <FilmFrame seconds={seconds} />
}

// A drawn film: evening on a bay, a boat goes by and a dolphin leaps once. Every
// moment is drawn from its time alone, so a strip of it is always right.
export function FilmFrame({ seconds }: FilmFrameProps) {
  const share = seconds / FILM_SECONDS
  const boatPlace = -30 + share * 190
  const boatSway = Math.sin(seconds * 1.6) * 2.4
  const sunHeight = 40 + share * 46

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 320 180"
      width="100%"
    >
      <Rect fill="#f7c08a" height={180} width={320} />
      <Rect fill="#f2a27c" height={64} width={320} />
      <Rect fill="#d98287" height={40} width={320} />
      <Rect fill="#a96f92" height={20} width={320} />
      <Rect fill="#2f3566" height={HORIZON} opacity={share * 0.5} width={320} />

      <Circle cx={214} cy={sunHeight} fill="#ffe9c0" opacity={0.35} r={26} />
      <Circle cx={214} cy={sunHeight} fill="#fff4dc" r={16} />

      <Path
        d={`M0 ${HORIZON}V82L38 70l34 12 30-8 42 24z`}
        fill="#7b5a7f"
        opacity={0.9}
      />
      <Path d={`M236 ${HORIZON}l34-14 26 6 24-9v17z`} fill="#8d6485" />

      <Rect fill="#4a5488" height={90} width={320} y={HORIZON} />
      <Rect fill="#3a4377" height={62} width={320} y={HORIZON + 24} />
      <Rect fill="#2b3361" height={40} width={320} y={HORIZON + 52} />
      <Ellipse cx={214} cy={106} fill="#ffd9a4" opacity={0.6} rx={30} ry={2} />
      <Ellipse
        cx={210}
        cy={114}
        fill="#ffd9a4"
        opacity={0.4}
        rx={20}
        ry={1.6}
      />
      <Ellipse
        cx={217}
        cy={122}
        fill="#ffd9a4"
        opacity={0.3}
        rx={12}
        ry={1.4}
      />

      <G transform={`translate(${boatPlace} 104) rotate(${boatSway})`}>
        <Path d="M-1-46V-6" stroke="#2a2440" strokeWidth={1.6} />
        <Path d="M-3-44V-9h-19q13-14 19-35z" fill="#fdf3e4" />
        <Path d="M2-40q11 14 14 31H2z" fill="#f0d3bd" />
        <Path d="M-26-5h50q-4 10-10 11h-31q-6-2-9-11z" fill="#33284a" />
      </G>

      <Dolphin seconds={seconds} />

      <Path
        d={drawWave(seconds, 150)}
        fill="none"
        stroke="#8f9bd0"
        strokeLinecap="round"
        strokeOpacity={0.5}
        strokeWidth={1.6}
      />
      <Path
        d={drawWave(seconds * 1.3 + 2, 166)}
        fill="none"
        stroke="#8f9bd0"
        strokeLinecap="round"
        strokeOpacity={0.35}
        strokeWidth={1.8}
      />
    </Svg>
  )
}

function Dolphin({ seconds }: FilmFrameProps) {
  const leapShare = (seconds - LEAP.start) / (LEAP.end - LEAP.start)

  if (leapShare <= 0 || leapShare >= 1) {
    return null
  }

  const across = 92 + leapShare * 130
  const height = Math.sin(leapShare * Math.PI) * 74
  const turn = -52 + leapShare * 104
  const splash = Math.max(1 - Math.min(leapShare, 1 - leapShare) * 5, 0)
  let splashPlace = 96

  if (leapShare > 0.5) {
    splashPlace = 220
  }

  return (
    <>
      <G
        opacity={splash}
        stroke="#e4e9ff"
        strokeLinecap="round"
        strokeWidth={2}
        transform={`translate(${splashPlace} 142)`}
      >
        <Path d="M-14 0l-6-10M-5-2l-2-15M6-2l3-14M15 0l7-9" />
      </G>
      <G transform={`translate(${across} ${146 - height}) rotate(${turn})`}>
        <Path
          d="M34 3Q22-11 0-11-8-20-13-21q1 6 1 11Q-24-6-33 1l-11-6 4 9-6 8 13-5Q-14 13 8 11q15-1 26-8z"
          fill="#56628f"
        />
        <Path d="M30 4Q16 12-6 11-18 9-26 5 4 8 30 4z" fill="#dfe4f7" />
        <Path d="M2 9q-1 9-9 12 1-8-1-12z" fill="#454f7a" />
        <Circle cx={21} cy={-2} fill="#1c2140" r={1.6} />
      </G>
    </>
  )
}

function drawWave(moment: number, height: number): string {
  const shift = Math.sin(moment) * 6

  return `M${18 + shift} ${height}q12-5 24 0M${120 - shift} ${height + 6}q14-5 28 0M${232 + shift} ${height}q12-5 24 0`
}

// Counts the time like a real player would tell it.
export function useStandInPlayer(firstPosition: number) {
  const [position, setPosition] = useState(firstPosition)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(
    function runFilm() {
      if (isPlaying == false) {
        return
      }

      const ticks = setInterval(function showNextFrame() {
        setPosition(function addFrame(oldPosition) {
          return Math.min(oldPosition + 1 / FILM_FRAME_RATE, FILM_SECONDS)
        })
      }, 1000 / FILM_FRAME_RATE)

      return function stopFilm() {
        clearInterval(ticks)
      }
    },
    [isPlaying],
  )

  return { position, setPosition, isPlaying, setIsPlaying }
}
