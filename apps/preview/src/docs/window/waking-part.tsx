import {
  type ComponentType,
  memo,
  type ReactNode,
  Suspense,
  startTransition,
  use,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from 'react'
import { Platform } from 'react-native'

import type { LateParts } from './late-parts'

interface WakingPartProps<Name extends string, Props extends object> {
  parts: LateParts<Name, Props>
  name: Name
  // The id of the element that the part draws around everything else.
  placeId: string
  partProps: Props
}

// A part of the page that is a script of its own, and that nobody needs first.
// What the build drew of it can be read, and its links work, until the script
// is there. React wakes each of these parts by itself, after the page around it.
export function WakingPart<Name extends string, Props extends object>({
  partProps,
  ...part
}: WakingPartProps<Name, Props>) {
  const [propsStore] = useState(function createOnce() {
    return createPropsStore(partProps)
  })

  useLayoutEffect(function passOn() {
    propsStore.write(partProps)
  })

  const isScriptThere = useArrivalSoon(part)

  return (
    <SleepingPart
      {...part}
      isScriptThere={isScriptThere}
      propsStore={propsStore}
    />
  )
}

// React wakes what the build drew only when it has nothing else to do, and a
// busy phone always has. A change makes it wake the part first, in small steps.
// With the script there, that takes nothing away.
function useArrivalSoon<Name extends string, Props extends object>({
  parts,
  name,
}: Pick<WakingPartProps<Name, Props>, 'parts' | 'name'>) {
  const [isScriptThere, setIsScriptThere] = useState(false)

  useEffect(
    function followArrival() {
      function noticeArrival() {
        if (parts.find(name) != null) {
          startTransition(function wakeSoon() {
            setIsScriptThere(true)
          })
        }
      }

      noticeArrival()

      return parts.followArrivals(noticeArrival)
    },
    [parts, name],
  )

  return isScriptThere
}

// For what stands around a part. True in the built page, which has every part.
export function useIsPartThere<Name extends string, Props extends object>(
  parts: LateParts<Name, Props>,
  name: Name,
) {
  return useSyncExternalStore(
    parts.followArrivals,
    function isThere() {
      return parts.find(name) != null
    },
    isThereInBuiltPage,
  )
}

function isThereInBuiltPage() {
  return true
}

interface SleepingPartProps<Name extends string, Props extends object>
  extends Omit<WakingPartProps<Name, Props>, 'partProps'> {
  propsStore: PropsStore<Props>
  isScriptThere: boolean
}

// React takes away what the build drew when anything about this changes before
// the script is there. So nothing does until then: new props wait in their store.
const SleepingPart = memo(function SleepingPart<
  Name extends string,
  Props extends object,
>({
  placeId,
  isScriptThere: _isScriptThere,
  ...part
}: SleepingPartProps<Name, Props>) {
  return (
    <Suspense fallback={<LastPicture placeId={placeId} />}>
      <AwakePart {...part} />
    </Suspense>
  )
}) as <Name extends string, Props extends object>(
  props: SleepingPartProps<Name, Props>,
) => ReactNode

type AwakePartProps<Name extends string, Props extends object> = Omit<
  SleepingPartProps<Name, Props>,
  'placeId' | 'isScriptThere'
>

const AwakePart = memo(function AwakePart<
  Name extends string,
  Props extends object,
>({ parts, name, propsStore }: AwakePartProps<Name, Props>) {
  const { Part } = usePartOnceThere(parts, name)
  // It wakes up as the build drew it, and changes right after.
  const partProps = useSyncExternalStore(
    propsStore.follow,
    propsStore.read,
    propsStore.readFirst,
  )

  return <Part {...partProps} />
}) as <Name extends string, Props extends object>(
  props: AwakePartProps<Name, Props>,
) => ReactNode

type PropsStore<Props extends object> = ReturnType<
  typeof createPropsStore<Props>
>

function createPropsStore<Props extends object>(firstProps: Props) {
  const listeners = new Set<() => void>()
  let lastProps = firstProps

  return {
    write(nextProps: Props) {
      if (isSame(lastProps, nextProps)) {
        return
      }

      lastProps = nextProps

      for (const noticeChange of listeners) {
        noticeChange()
      }
    },

    read() {
      return lastProps
    },

    readFirst() {
      return firstProps
    },

    follow(noticeChange: () => void) {
      listeners.add(noticeChange)

      return function stopFollowing() {
        listeners.delete(noticeChange)
      }
    },
  }
}

function isSame<Props extends object>(lastProps: Props, nextProps: Props) {
  const lastEntries = Object.entries(lastProps)
  const nextValues = new Map(Object.entries(nextProps))

  return (
    lastEntries.length == nextValues.size &&
    lastEntries.every(function isSameValue([name, value]) {
      return Object.is(nextValues.get(name), value)
    })
  )
}

function usePartOnceThere<Name extends string, Props extends object>(
  parts: LateParts<Name, Props>,
  name: Name,
): { Part: ComponentType<Props> } {
  // Asked every time, also when the part is there already. A place that waited
  // with use() and then goes on without it leaves React waiting, and later
  // changes of the page are never drawn.
  const ArrivedPart = use(parts.loadUntilThere(name))

  return { Part: ArrivedPart }
}

interface LastPictureProps {
  placeId: string
}

// When another page is opened before the script is there, React takes away what
// the build drew. A copy of it stands there until then, so nothing goes away
// under the eyes of a visitor.
function LastPicture({ placeId }: LastPictureProps) {
  const [builtPicture] = useState(function copyBuiltPart() {
    if (typeof document == 'undefined') {
      return ''
    }

    return document.getElementById(placeId)?.outerHTML ?? ''
  })

  if (Platform.OS != 'web' || builtPicture == '') {
    return null
  }

  return (
    <div
      // biome-ignore lint/security/noDangerouslySetInnerHtml: our own page, as the build wrote it.
      dangerouslySetInnerHTML={{ __html: builtPicture }}
      style={withoutBox}
    />
  )
}

// The copy stands where the part stood, as if nothing were around it.
const withoutBox = { display: 'contents' } as const
