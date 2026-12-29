import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { MadeiraPicture } from './expanding-card-pictures'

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

  const hasLink = text.includes(copy.peaksUrl)
  const isPreviewShown = hasLink && isRemoved == false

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.members}>{copy.showcaseMembers}</Text>
      </View>

      <View style={looks.thread}>
        <Bubble entrance="none" variant="muted">
          <BubbleContent>{copy.showcaseFirst}</BubbleContent>
        </Bubble>

        {sent != null && <SentLink sent={sent} />}

        {sent != null && (
          <Text
            accessibilityRole="button"
            onPress={startOver}
            style={looks.again}
          >
            {copy.showcaseAgain}
          </Text>
        )}

        {sent == null && isPreviewShown && (
          <WalkPreview loading={hasLoaded == false} onRemove={removePreview} />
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
      <Bubble align="end" style={looks.sentPreview} variant="ghost">
        <WalkPreview loading={false} />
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
  loading: boolean
  onRemove?: () => void
}

function WalkPreview({ loading, onRemove }: WalkPreviewProps) {
  const removal = { onRemove }

  return (
    <LinkPreview
      description={copy.peaksDescription}
      loading={loading}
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

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
