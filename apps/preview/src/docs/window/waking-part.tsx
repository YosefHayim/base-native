import { type ComponentType, Suspense, use, useState } from 'react'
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
  parts,
  name,
  placeId,
  partProps,
}: WakingPartProps<Name, Props>) {
  return (
    <Suspense fallback={<LastPicture placeId={placeId} />}>
      <AwakePart name={name} partProps={partProps} parts={parts} />
    </Suspense>
  )
}

type AwakePartProps<Name extends string, Props extends object> = Omit<
  WakingPartProps<Name, Props>,
  'placeId'
>

function AwakePart<Name extends string, Props extends object>({
  parts,
  name,
  partProps,
}: AwakePartProps<Name, Props>) {
  const Part: ComponentType<Props> =
    parts.find(name) ?? use(parts.loadUntilThere(name))

  return <Part {...partProps} />
}

interface LastPictureProps {
  placeId: string
}

// When the page around it changes before the script is there, React takes away
// what the build drew. A copy of it stands there until then, so nothing goes
// away under the eyes of a visitor.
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
      style={{ display: 'contents' }}
    />
  )
}
