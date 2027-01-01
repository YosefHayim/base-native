import {
  type ComponentType,
  type Dispatch,
  type HTMLAttributes,
  type RefObject,
  type SetStateAction,
  use,
  useEffect,
  useState,
} from 'react'
import { useWasBuiltAhead } from '@/docs/component-page/stage/use-was-built-ahead'
import type { LateParts } from './late-parts'

interface LatePartSettings<Name extends string, Props extends object> {
  parts: LateParts<Name, Props>
  name: Name
  // The page before stays until this part is there.
  isShownFirst: boolean
  // The page is built without its picture.
  isLeftOut: boolean
}

// A part that is a script of its own, or null while there is only its picture.
export function useLatePart<Name extends string, Props extends object>({
  parts,
  name,
  isShownFirst,
  isLeftOut,
}: LatePartSettings<Name, Props>) {
  const wasBuiltAhead = useWasBuiltAhead()
  const [Part, showPart] = useState<ComponentType<Props> | null>(
    function readKnownPart() {
      if (isLeftOut && wasBuiltAhead) {
        return null
      }

      return parts.find(name) ?? null
    },
  )

  // Only on arrival: a part that already stands there never makes a page wait.
  const [isAwaited] = useState(
    isShownFirst && wasBuiltAhead == false && Part == null,
  )

  if (isAwaited) {
    // React may keep what this component knew before the wait: no part yet.
    const AwaitedPart = use(parts.load(name))

    return { Part: AwaitedPart, showPart }
  }

  return { Part, showPart }
}

interface TogetherSettings<Name extends string, Props extends object> {
  parts: LateParts<Name, Props>
  names: readonly Name[]
}

// React draws a part only after the one before it, and a part that is shown
// first waits for its script. So all of them are asked for before the first one.
export function useLatePartsTogether<
  Name extends string,
  Props extends object,
>({ parts, names }: TogetherSettings<Name, Props>) {
  const wasBuiltAhead = useWasBuiltAhead()

  if (wasBuiltAhead) {
    return
  }

  for (const name of names) {
    parts.loadAhead(name)
  }
}

// The rest describes the element that the part itself will stand in too.
interface BuiltPictureProps<Name extends string, Props extends object>
  extends HTMLAttributes<HTMLDivElement> {
  parts: LateParts<Name, Props>
  name: Name
  // Whether somebody sees it, or will soon.
  isNear: boolean
  placeRef?: RefObject<HTMLDivElement | null>
  onArrival: Dispatch<SetStateAction<ComponentType<Props> | null>>
}

// What the build drew of a part. It stays until the part itself is there.
export function BuiltPicture<Name extends string, Props extends object>({
  parts,
  name,
  isNear,
  placeRef,
  onArrival,
  ...place
}: BuiltPictureProps<Name, Props>) {
  useEffect(
    function loadWhenNear() {
      if (isNear == false) {
        return
      }

      function showWhenArrived() {
        const ArrivedPart = parts.find(name)

        if (ArrivedPart != null) {
          onArrival(function keepComponent() {
            return ArrivedPart
          })
        }
      }

      // The place around it still works. Whoever comes back here asks again.
      function allowNewTry(error: unknown) {
        console.error({ error })
        parts.forgetLost()
      }

      // Without forgetting, a part that was lost once would stay lost.
      function askForPart() {
        parts.forgetLost()
        parts.load(name).catch(allowNewTry)
      }

      const stopFollowing = parts.followArrivals(showWhenArrived)

      showWhenArrived()
      askForPart()
      window.addEventListener('online', askForPart)

      return function stopAsking() {
        stopFollowing()
        window.removeEventListener('online', askForPart)
      }
    },
    [parts, name, isNear, onArrival],
  )

  return (
    <div
      {...place}
      ref={placeRef}
      suppressHydrationWarning
      // biome-ignore lint/security/noDangerouslySetInnerHtml: always empty, so React keeps what the build drew.
      dangerouslySetInnerHTML={PICTURE_OF_THE_BUILD}
    />
  )
}

// React leaves what already stands in an element alone while this stays the
// same object.
const PICTURE_OF_THE_BUILD = { __html: '' }
