import { BuiltPicture, useLatePart } from '@/docs/window/late-part'
import { createLateParts } from '@/docs/window/late-parts'

import type { ReadyInboxProps } from './ready-inbox'

const loadedInbox = createLateParts<'inbox', ReadyInboxProps>(
  async function loadInbox() {
    return (await import('./ready-inbox')).ReadyInbox
  },
)

// The inbox brings all illustrations of the kit along, and it stands far down
// the page. So it is a script of its own.
export function LateInbox(inboxProps: ReadyInboxProps) {
  const { Part: Inbox, showPart } = useLatePart({
    parts: loadedInbox,
    name: 'inbox',
    isShownFirst: false,
    isLeftOut: false,
  })

  if (Inbox == null) {
    return (
      <BuiltPicture
        isNear={true}
        name="inbox"
        parts={loadedInbox}
        onArrival={showPart}
      />
    )
  }

  return <Inbox {...inboxProps} />
}
