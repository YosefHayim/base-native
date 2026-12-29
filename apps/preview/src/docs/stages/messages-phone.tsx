import type { CallKind } from 'touchmade/incoming-call-screen'

import { type MessagesStart, MessagesWalk } from '@/walks/messages-walk'

import { WalkPhone } from './walk-phone'

interface MessagesPhoneProps {
  hint: string
  startsAt: MessagesStart
  callKind?: CallKind
}

// The app for messages and calls, opened at the screen of a page.
export function MessagesPhone({
  hint,
  startsAt,
  callKind = 'video',
}: MessagesPhoneProps) {
  return (
    <WalkPhone
      hint={hint}
      showWalk={function showMessages(settings) {
        return (
          <MessagesWalk callKind={callKind} startsAt={startsAt} {...settings} />
        )
      }}
    />
  )
}
