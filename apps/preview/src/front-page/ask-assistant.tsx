import { type SyntheticEvent, useEffect, useState } from 'react'
import { BrandIcon, type BrandIconName } from 'touchmade/brand-icon'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { Marquee } from 'touchmade/marquee'
import { TypingDots } from 'touchmade/typing-dots'

import { askedParts } from './ask-parts'
import { usePlayedExample } from './use-played-example'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { ask } = words

const PART_HEIGHT = 360

interface AskedRequest {
  text: string
  part: string
  assistant: string
  icon: string
  isOnlyShown?: boolean
}

function writeTalk({ text, isOnlyShown }: AskedRequest) {
  return {
    request: text,
    followUp: ask.followUp,
    isPressed: isOnlyShown != true,
  }
}

const firstRowRequests = ask.requests.filter(function isEven(_request, place) {
  return place % 2 == 0
})
const secondRowRequests = ask.requests.filter(function isOdd(_request, place) {
  return place % 2 == 1
})
const firstRequest = ask.requests[0] as AskedRequest

export function AskAssistant() {
  const [asked, setAsked] = useState<AskedRequest>(firstRequest)
  const [ownMessages, setOwnMessages] = useState<string[]>([])
  const { playerRef, draft, setDraft, cursor, hasReached, play, takeOver } =
    usePlayedExample()

  // Only a narrow page shows one side at a time. A visitor may pick it.
  const [pickedSide, setPickedSide] = useState<string | null>(null)
  let playedSide = 'talk'

  if (hasReached('trying')) {
    playedSide = 'part'
  }

  const shownSide = pickedSide ?? playedSide
  const Part = askedParts[asked.part]
  const command = `npx touchmade add ${asked.part}`

  function choose(request: AskedRequest) {
    setAsked(request)
    setOwnMessages([])
    setPickedSide(null)
    playerRef.current?.scrollIntoView({ block: 'nearest' })
    play(writeTalk(request))
  }

  // The played cursor presses too. Only a real hand or key ends the play.
  function handleTouch(event: SyntheticEvent) {
    if (cursor != null && event.nativeEvent.isTrusted) {
      takeOver()
    }
  }

  function handleSend(text: string) {
    setDraft('')
    setOwnMessages([...ownMessages, text])
  }

  function showRequest(request: AskedRequest) {
    return (
      <button
        aria-pressed={request.part == asked.part}
        className="front-request"
        key={request.part}
        onClick={function askForThis() {
          choose(request)
        }}
        type="button"
      >
        <BrandIcon height={18} name={request.icon as BrandIconName} />
        <span>{request.text}</span>
      </button>
    )
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: plays once, when the player first comes into view
  useEffect(function playWhenFirstSeen() {
    const player = playerRef.current

    if (player == null) {
      return
    }

    let hasStarted = false
    const watcher = new IntersectionObserver(
      function startOnce([seen]) {
        if (seen?.isIntersecting && hasStarted == false) {
          hasStarted = true
          play(writeTalk(firstRequest))
        }
      },
      { threshold: 0.4 },
    )

    watcher.observe(player)

    return function stopWatching() {
      watcher.disconnect()
    }
  }, [])

  // The newest message stays in sight when the talk is taller than its room.
  useEffect(function showNewestMessage() {
    const messages = document.getElementById('front-ask-messages')

    if (messages != null) {
      messages.scrollTop = messages.scrollHeight
    }
  })

  // Once out of sight the talk is finished without presses, so a part that takes
  // the focus never pulls the page back to itself.
  useEffect(
    function finishOutOfSight() {
      const player = playerRef.current

      if (player == null || cursor == null) {
        return
      }

      const watcher = new IntersectionObserver(function finish([seen]) {
        if (seen?.isIntersecting == false) {
          takeOver()
        }
      })

      watcher.observe(player)

      return function stopWatching() {
        watcher.disconnect()
      }
    },
    [cursor, takeOver, playerRef],
  )

  return (
    <section className="front-section" id="front-ask">
      <h2>{ask.title}</h2>
      <p className="front-line">{ask.line}</p>

      <div id="front-ask-rows">
        <Marquee gap={12} label={ask.firstRow} speed={26}>
          {firstRowRequests.map(showRequest)}
        </Marquee>
        <Marquee direction="end" gap={12} label={ask.secondRow} speed={26}>
          {secondRowRequests.map(showRequest)}
        </Marquee>
      </div>

      <div
        data-side={shownSide}
        id="front-ask-player"
        onKeyDownCapture={handleTouch}
        onPointerDownCapture={handleTouch}
        ref={playerRef}
      >
        <div id="front-ask-bar">
          <span>
            <BrandIcon height={20} name={asked.icon as BrandIconName} />
            {asked.assistant}
          </span>
          <small>{ask.label}</small>
          <button
            onClick={function playAgain() {
              choose(asked)
            }}
            type="button"
          >
            {ask.again}
          </button>
        </div>

        <div className="front-chips" id="front-ask-sides">
          {ask.sides.map(function showSide({ id, title }) {
            return (
              <button
                aria-pressed={id == shownSide}
                key={id}
                onClick={function pickSide() {
                  setPickedSide(id)
                }}
                type="button"
              >
                {title}
              </button>
            )
          })}
        </div>

        <div id="front-ask-talk">
          <div aria-live="polite" id="front-ask-messages">
            {hasReached('sent') && (
              <Bubble align="end">
                <BubbleContent>{asked.text}</BubbleContent>
              </Bubble>
            )}
            {hasReached('thinking') && hasReached('running') == false && (
              <TypingDots people={[{ name: asked.assistant }]} />
            )}
            {hasReached('running') && (
              <>
                <Bubble variant="muted">
                  <BubbleContent>{ask.running}</BubbleContent>
                </Bubble>
                <code dir="ltr">{command}</code>
              </>
            )}
            {hasReached('added') && (
              <Bubble variant="muted">
                <BubbleContent>{ask.added}</BubbleContent>
              </Bubble>
            )}
            {hasReached('asked-more') && (
              <Bubble align="end">
                <BubbleContent>{ask.followUp}</BubbleContent>
              </Bubble>
            )}
            {hasReached('answered') && (
              <Bubble variant="muted">
                <BubbleContent>{ask.answer}</BubbleContent>
              </Bubble>
            )}
            {ownMessages.map(function showOwnMessage(text, place) {
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: messages are only ever added at the end
                <div className="front-ask-own" key={place}>
                  <Bubble align="end">
                    <BubbleContent>{text}</BubbleContent>
                  </Bubble>
                  <Bubble variant="muted">
                    <BubbleContent>{ask.notLive}</BubbleContent>
                  </Bubble>
                </div>
              )
            })}
          </div>

          <div id="front-ask-composer">
            <ChatInput
              label={ask.composer}
              onChangeText={setDraft}
              onSend={handleSend}
              placeholder={ask.composer}
              value={draft}
            />
          </div>
        </div>

        <div
          data-added={hasReached('added')}
          data-part={asked.part}
          id="front-ask-stage"
        >
          <WhenInReach height={PART_HEIGHT} key={asked.part}>
            {Part != null && <Part />}
          </WhenInReach>
        </div>

        {cursor != null && (
          <svg
            aria-hidden="true"
            data-pressing={cursor.isPressing}
            id="front-ask-cursor"
            style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
            viewBox="0 0 24 24"
          >
            <path d="M4 2l16 11h-7l4 8-4 1.5-4-8-5 5z" />
          </svg>
        )}
      </div>
    </section>
  )
}
