import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { Spinner } from 'touchmade/spinner'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'
import { CopyCommand } from '@/home/copy-command'

import { FORWARD_MILLISECONDS } from './carry-part'
import { dressWindows, hasOpenWindow } from './dress-windows'
import {
  isInQuestion,
  listPagesBehind,
  listQuestionHolders,
} from './question-in-front'
import type { RowPart } from './row-part'
import words from './words.json'

interface ForwardStageProps {
  // The part that stands in the middle, or the last one, while it goes back.
  part: RowPart | null
  isOpen: boolean
  // The next part was asked for, but its script isn't there yet.
  isWaiting: boolean
  themeMode: ThemeMode
  middleRef: RefObject<HTMLDivElement | null>
  wayBackRef: RefObject<HTMLDivElement | null>
  // The stage is there, so a part can come forward.
  onArrival: () => void
  onStep: (steps: number) => void
  onClose: () => void
}

// React only hears a press on a part inside its own root element, so the stage
// stands there too, beside the website.
function readRoot(): Element | null {
  return document.getElementById('root')
}

// The page is built ahead of time without a stage.
function readBuiltRoot(): Element | null {
  return null
}

function watchNothing() {
  return function stopWatching() {}
}

// The place in front of the rows, where one part is large and works.
export function ForwardStage({
  part,
  isOpen,
  isWaiting,
  themeMode,
  middleRef,
  wayBackRef,
  onArrival,
  onStep,
  onClose,
}: ForwardStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const root = useSyncExternalStore(watchNothing, readRoot, readBuiltRoot)

  const noticeArrival = useEffectEvent(onArrival)

  useEffect(
    function openWhatWasPressedEarly() {
      if (root != null) {
        noticeArrival()
      }
    },
    [root],
  )

  function showPrevious() {
    onStep(-1)
  }

  function showNext() {
    onStep(1)
  }

  useEffect(
    function listenToKeys() {
      if (isOpen == false) {
        return
      }

      stageRef.current?.focus({ preventScroll: true })

      function handleKey(event: KeyboardEvent) {
        if (isInQuestion(event.target)) {
          return
        }

        // It closes a menu of the part first.
        if (event.key == 'Escape' && hasOpenWindow()) {
          return
        }

        if (event.key == 'Escape') {
          event.preventDefault()
          onClose()
          return
        }

        // A slider or a calendar in the middle uses the arrows itself.
        const isInsidePart =
          event.target instanceof Node &&
          middleRef.current?.contains(event.target) == true

        if (isInsidePart) {
          return
        }

        if (event.key == 'ArrowRight') {
          event.preventDefault()
          onStep(1)
        }

        if (event.key == 'ArrowLeft') {
          event.preventDefault()
          onStep(-1)
        }
      }

      document.addEventListener('keydown', handleKey)

      return function stopListening() {
        document.removeEventListener('keydown', handleKey)
      }
    },
    [isOpen, middleRef, onClose, onStep],
  )

  useEffect(
    function lookAfterOtherLayers() {
      if (isOpen == false) {
        return
      }

      const stopDressing = dressWindows(themeMode)

      // The question can only lie over the stage when nothing around it is a
      // layer of its own. The marks stay, so it never blinks.
      if (root != null) {
        for (const holder of listQuestionHolders(root)) {
          holder.setAttribute('data-holds-question', '')
        }
      }

      // The light button draws its scene over everything. See the rules.
      document.documentElement.dataset['forward'] = ''

      return function leaveOtherLayers() {
        stopDressing()
        delete document.documentElement.dataset['forward']
      }
    },
    [isOpen, root, themeMode],
  )

  // The stage stands beside the website in the page, so the header and the page
  // behind it can't be used while a part is in the middle. The question about
  // counting visits can, so nobody is told that only the stage is there.
  useEffect(
    function lockWebsite() {
      if (root == null || isOpen == false) {
        return
      }

      const pagesBehind = listPagesBehind(root, stageRef.current)

      // The browser goes over the whole page for it, so the part arrives first.
      const waitingForPart = setTimeout(function lock() {
        for (const pageBehind of pagesBehind) {
          pageBehind.setAttribute('inert', '')
        }
      }, FORWARD_MILLISECONDS)

      return function unlockWebsite() {
        clearTimeout(waitingForPart)

        for (const pageBehind of pagesBehind) {
          pageBehind.removeAttribute('inert')
        }
      }
    },
    [isOpen, root],
  )

  // The built page doesn't have a stage yet.
  if (root == null) {
    return null
  }

  return createPortal(
    <div
      ref={stageRef}
      aria-label={part?.name}
      data-ground=""
      data-open={isOpen}
      data-rows-design=""
      data-theme-scope={themeMode}
      id="forward"
      inert={isOpen == false}
      role="dialog"
      tabIndex={-1}
    >
      {/* Escape and the cross do the same for a keyboard. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: see above */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: see above */}
      <div id="forward-veil" onClick={onClose} />

      <button
        aria-label={words.forward.previous}
        className="forward-button"
        id="forward-previous"
        type="button"
        onClick={showPrevious}
      >
        <Icon height={20} name="chevron-left" width={20} />
      </button>

      <div ref={middleRef} id="forward-middle" />

      {isOpen && isWaiting && (
        <div data-wait="">
          <Spinner size="lg" />
        </div>
      )}

      <button
        aria-label={words.forward.next}
        className="forward-button"
        id="forward-next"
        type="button"
        onClick={showNext}
      >
        <Icon height={20} name="chevron-right" width={20} />
      </button>

      <button
        aria-label={words.forward.close}
        className="forward-button"
        id="forward-close"
        type="button"
        onClick={onClose}
      >
        <Icon height={20} name="close" width={20} />
      </button>

      <div id="forward-words">
        {part != null && (
          <View style={styles.words}>
            <View style={styles.nameLine}>
              <Text aria-level={2} role="heading" style={styles.name}>
                {part.name}
              </Text>
              <HoverLink
                href={part.href}
                hoveredStyle={styles.hoveredLink}
                style={styles.link}
              >
                <Text style={styles.linkWords}>{words.forward.page}</Text>
              </HoverLink>
            </View>
            <CopyCommand key={part.command} command={part.command} />
          </View>
        )}
      </div>

      <div ref={wayBackRef} id="forward-way-back" />
    </div>,
    root,
  )
}

const styles = StyleSheet.create({
  words: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 40,
    rowGap: 10,
    paddingHorizontal: 16,
  },
  nameLine: {
    alignItems: 'flex-start',
  },
  name: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.8,
    lineHeight: 32,
  },
  link: {
    minHeight: 28,
    justifyContent: 'center',
  },
  hoveredLink: {
    opacity: 0.7,
  },
  linkWords: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
    textDecorationLine: 'underline',
    textDecorationColor: docsColors.faint,
  },
})
