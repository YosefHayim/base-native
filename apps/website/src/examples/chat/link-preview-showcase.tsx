import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

const READING_MILLISECONDS = 1500

interface SentMessage {
  text: string
  hasPreview: boolean
}

export function LinkPreviewShowcase() {
  const [text, setText] = useState(copy.peaksUrl)
  const [isRemoved, setIsRemoved] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [sent, setSent] = useState<SentMessage | null>(null)

  const isPreviewShown = text.includes(copy.peaksUrl) && isRemoved == false

  useEffect(
    function readThePage() {
      if (isPreviewShown == false) {
        return undefined
      }

      const reading = setTimeout(function showPage() {
        setHasLoaded(true)
      }, READING_MILLISECONDS)

      return function stopReading() {
        clearTimeout(reading)
      }
    },
    [isPreviewShown],
  )

  function changeText(nextText: string) {
    setText(nextText)

    if (nextText.includes(copy.peaksUrl) == false) {
      setIsRemoved(false)
      setHasLoaded(false)
    }
  }

  function removePreview() {
    setIsRemoved(true)
  }

  function send(sentText: string) {
    setSent({ text: sentText, hasPreview: isPreviewShown })
  }

  function startOver() {
    setSent(null)
    setIsRemoved(false)
    setHasLoaded(false)
    setText(copy.peaksUrl)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.members}>{copy.showcaseMembers}</Text>
      </View>

      <View style={styles.thread}>
        <Bubble entrance="none" variant="muted">
          <BubbleContent>{copy.showcaseFirst}</BubbleContent>
        </Bubble>

        {sent != null && <SentLink sent={sent} />}

        {sent != null && (
          <Text
            accessibilityRole="button"
            onPress={startOver}
            style={styles.again}
          >
            {copy.showcaseAgain}
          </Text>
        )}

        {sent == null && isPreviewShown && (
          <WalkPreview busy={hasLoaded == false} onRemove={removePreview} />
        )}
      </View>

      <ChatInput
        entrance="none"
        maxLines={2}
        onChangeText={changeText}
        onSend={send}
        value={text}
      />
    </ShowcaseSheet>
  )
}

interface SentLinkProps {
  sent: SentMessage
}

function SentLink({ sent }: SentLinkProps) {
  if (sent.hasPreview) {
    return (
      <Bubble align="end" style={styles.sentPreview} variant="ghost">
        <WalkPreview busy={false} />
      </Bubble>
    )
  }

  return (
    <Bubble align="end">
      <BubbleContent>{sent.text}</BubbleContent>
    </Bubble>
  )
}

interface WalkPreviewProps {
  busy: boolean
  onRemove?: () => void
}

function WalkPreview({ busy, onRemove }: WalkPreviewProps) {
  const removal = { onRemove }

  return (
    <LinkPreview
      description={copy.peaksDescription}
      busy={busy}
      words={{
        loadingPreview: copy.loadingLabel,
        removePreview: copy.removeLabel,
      }}
      picture={<MadeiraPicture place="peaks" />}
      title={copy.peaksTitle}
      url={copy.peaksUrl}
      {...(onRemove != null && removal)}
    />
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  members: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  thread: {
    minHeight: 348,
    justifyContent: 'flex-end',
    gap: 12,
  },
  sentPreview: {
    width: '92%',
    alignSelf: 'flex-end',
  },
  again: {
    alignSelf: 'center',
    paddingVertical: 6,
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
})
