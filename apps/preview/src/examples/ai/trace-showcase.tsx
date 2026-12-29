import { useState } from 'react'
import { Button } from 'touchmade/button'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from 'touchmade/trace'

import copy from '@/copy/trace.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TraceShowcase() {
  const [isSent, setIsSent] = useState(false)

  function handleToggle() {
    const willBeSent = isSent == false

    setIsSent(willBeSent)
  }

  return (
    <ShowcaseSheet>
      <Trace entrance="none">
        <Step note={copy.showcaseReadNote} title={copy.showcaseRead} />
        <Step note={copy.showcaseMatchNote} title={copy.showcaseMatch} />
        <SendStep isSent={isSent} />
      </Trace>

      <SendButton isSent={isSent} onPress={handleToggle} />
    </ShowcaseSheet>
  )
}

function Step({ title, note }: { title: string; note: string }) {
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceIcon>{copy.showcaseDoneMark}</TraceIcon>
          <TraceTitle>{title}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>

      <TraceCollapsibleContent>{note}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function SendStep({ isSent }: { isSent: boolean }) {
  if (isSent) {
    return <Step note={copy.showcaseSentNote} title={copy.showcaseSent} />
  }

  return (
    <TraceLine status="pending">
      <TraceIcon>{copy.showcaseWaitingMark}</TraceIcon>
      <TraceTitle>{copy.showcaseWaiting}</TraceTitle>
    </TraceLine>
  )
}

interface SendButtonProps {
  isSent: boolean
  onPress: () => void
}

function SendButton({ isSent, onPress }: SendButtonProps) {
  if (isSent) {
    return (
      <Button label={copy.showcaseUndo} variant="outline" onPress={onPress} />
    )
  }

  return <Button label={copy.showcaseApprove} onPress={onPress} />
}
