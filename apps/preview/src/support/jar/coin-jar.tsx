import { useEffect, useEffectEvent, useState } from 'react'
import { useDirection } from 'touchmade/direction'

import {
  CloseButton,
  type LookProps,
  SupportButton,
  SupportText,
} from '../look-parts'
import { usePlayedProgress } from '../use-played-progress'
import { supportWords } from '../words'
import { Coin, CoinPaints } from './coin'
import {
  firstLanding,
  JAR_MIDDLE,
  lyingCoins,
  type Place,
  readImpact,
  readRoll,
  readThrow,
  restingPlace,
  SHELF,
  secondLanding,
} from './coin-flight'
import { GlassBehind, GlassInFront, GlassPaints } from './glass'
import { useCoinInHand } from './use-coin-in-hand'

const ROLL_MILLISECONDS = 900
const THROW_MILLISECONDS = 1150
const FIRST_ROLL_WAITS = 800
const FIRST_THROW_WAITS = FIRST_ROLL_WAITS + ROLL_MILLISECONDS + 60
const SECOND_ROLL_WAITS = FIRST_THROW_WAITS + THROW_MILLISECONDS * 0.6

// A coin rolls in and jumps into the jar. The next one waits on the shelf for
// the visitor, who can throw it: that opens the page for support.
export function CoinJar({ copiedNames, supportPage, onLeave }: LookProps) {
  const words = supportWords[useDirection()]
  const [thrownFrom, setThrownFrom] = useState<Place | null>(null)
  const { coinPlace, isHeld, takeCoin, moveCoin, letCoinGo, putCoinBack } =
    useCoinInHand(throwCoin)

  const firstRoll = usePlayedProgress({
    isPlaying: true,
    waitMilliseconds: FIRST_ROLL_WAITS,
    milliseconds: ROLL_MILLISECONDS,
  })
  const firstThrow = usePlayedProgress({
    isPlaying: true,
    waitMilliseconds: FIRST_THROW_WAITS,
    milliseconds: THROW_MILLISECONDS,
  })
  const secondRoll = usePlayedProgress({
    isPlaying: true,
    waitMilliseconds: SECOND_ROLL_WAITS,
    milliseconds: ROLL_MILLISECONDS,
  })
  const secondThrow = usePlayedProgress({
    isPlaying: thrownFrom != null,
    waitMilliseconds: 0,
    milliseconds: THROW_MILLISECONDS,
  })

  const impact = readImpact(firstThrow) + readImpact(secondThrow)
  const hasLandedByHand = secondThrow == 1

  // The page opens while the visitor lets go. Safari blocks a page that opens
  // later, such as after the coin has landed.
  function throwCoin(droppedAt: Place) {
    setThrownFrom(droppedAt)
    window.open(supportPage, '_blank', 'noopener,noreferrer')
  }

  const leave = useEffectEvent(onLeave)

  useEffect(
    function leaveAfterLanding() {
      if (hasLandedByHand) {
        leave()
      }
    },
    [hasLandedByHand],
  )

  return (
    <section aria-label={words.invitation} className="support-card jar">
      <svg
        aria-hidden="true"
        className="jar-scene"
        height="200"
        viewBox="0 0 340 200"
        width="340"
      >
        <CoinPaints />
        <GlassPaints />

        <g transform={`rotate(${impact * -1.6} ${JAR_MIDDLE} ${SHELF})`}>
          <GlassBehind />
          {lyingCoins.map(function showLyingCoin(pose) {
            const hop = impact * (SHELF - pose.y) * 0.14

            return <Coin key={pose.x} pose={{ ...pose, y: pose.y - hop }} />
          })}
          {firstThrow > 0 && (
            <Coin
              pose={readThrow({
                from: restingPlace,
                landing: firstLanding,
                flown: firstThrow,
              })}
            />
          )}
          {thrownFrom != null && (
            <Coin
              pose={readThrow({
                from: thrownFrom,
                landing: secondLanding,
                flown: secondThrow,
              })}
            />
          )}
          <GlassInFront label={words.coffeeJar} />
        </g>

        {firstThrow == 0 && <Coin pose={readRoll(firstRoll)} />}

        {thrownFrom == null && secondRoll > 0 && secondRoll < 1 && (
          <Coin pose={readRoll(secondRoll)} />
        )}

        {thrownFrom == null && secondRoll == 1 && (
          <g
            className="jar-coin-to-take"
            data-held={isHeld}
            onPointerCancel={putCoinBack}
            onPointerDown={takeCoin}
            onPointerMove={moveCoin}
            onPointerUp={letCoinGo}
          >
            <circle
              className="jar-coin-room"
              cx={coinPlace.x}
              cy={coinPlace.y}
              r="24"
            />
            <Coin pose={{ ...coinPlace, degrees: 0, faceHeight: 1 }} />
          </g>
        )}
      </svg>

      <CloseButton onClose={onLeave} />
      <SupportText copiedCount={copiedNames.length} />
      <SupportButton supportPage={supportPage} onOpen={onLeave} />
      <p className="jar-hint">{words.coinHint}</p>
    </section>
  )
}
