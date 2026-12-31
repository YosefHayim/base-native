import { useState } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { CheckIcon } from 'touchmade/icons/check'
import { Announcement } from 'touchmade/parts/announcement'
import {
  SIGNATURE_HEIGHT,
  SIGNATURE_WIDTH,
} from 'touchmade/parts/signature-pad-parts'
import {
  SignaturePad,
  type SignatureStroke,
  writeSignatureSvg,
} from 'touchmade/signature-pad'

import copy from '@/copy/signature-pad.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { SignatureReceiptPaper } from './signature-receipt-paper'
import { useReceiptLook } from './use-receipt-look'

const words = copy.showcase

export function SignaturePadShowcase() {
  const [strokes, setStrokes] = useState<readonly SignatureStroke[]>([])
  const [isMissing, setIsMissing] = useState(false)
  const [isDelivered, setIsDelivered] = useState(false)
  const look = useReceiptLook(isDelivered)

  function handleSign(nextStrokes: readonly SignatureStroke[]) {
    setStrokes(nextStrokes)
    setIsMissing(false)
  }

  function handleConfirm() {
    if (strokes.length == 0) {
      setIsMissing(true)
      return
    }

    setIsDelivered(true)
  }

  function handleBack() {
    setIsDelivered(false)
  }

  return (
    <ShowcaseSheet>
      <Announcement words={readAnnouncement(isDelivered)} />

      <View style={styles.receipt}>
        <SignatureReceiptPaper look={look.paper} />

        <View>
          <Animated.View
            aria-hidden={isDelivered}
            style={[styles.heading, look.parcel]}
          >
            <ShowcaseTitle>{words.title}</ShowcaseTitle>
            <Text style={styles.line}>{words.detail}</Text>
          </Animated.View>

          <Animated.View
            aria-hidden={isDelivered == false}
            style={[styles.delivered, look.delivered]}
          >
            <View style={styles.heading}>
              <ShowcaseTitle>{words.deliveredTitle}</ShowcaseTitle>
              <Text style={styles.line}>{words.deliveredDetail}</Text>
            </View>

            <Animated.View style={[styles.check, look.check]}>
              <CheckIcon
                color={design.primaryForeground}
                strokeWidth={2.5}
                width={20}
              />
            </Animated.View>
          </Animated.View>
        </View>

        <View style={styles.recipient}>
          <Text style={styles.line}>{words.recipientLabel}</Text>
          <Text style={styles.name}>{words.recipient}</Text>
        </View>

        <View>
          <Animated.View
            aria-hidden={isDelivered}
            style={[
              styles.signing,
              isDelivered && styles.untouchable,
              look.pad,
            ]}
          >
            {/* Switched off when nobody sees it any more, so it fades without
            turning gray, and the keyboard passes its buttons. */}
            <SignaturePad
              disabled={isDelivered && look.isPadGone}
              entrance="none"
              invalid={isMissing}
              label={copy.label}
              onValueChange={handleSign}
              value={strokes}
            />

            {isMissing && (
              <Text accessibilityLiveRegion="polite" style={styles.missing}>
                {words.missing}
              </Text>
            )}
          </Animated.View>

          {/* The same ink in the same place, so only the pad goes away. */}
          <Animated.View
            accessibilityLabel={words.pictureLabel}
            accessibilityRole="image"
            aria-hidden={isDelivered == false}
            style={[styles.ink, look.ink]}
          >
            <SvgXml
              height="100%"
              width="100%"
              xml={writeSignatureSvg(strokes, design.foreground)}
            />
          </Animated.View>
        </View>
      </View>

      <CrossFade name={String(isDelivered)}>
        {isDelivered && (
          <Button
            entrance="none"
            label={words.again}
            onPress={handleBack}
            variant="outline"
          />
        )}

        {isDelivered == false && (
          <Button
            entrance="none"
            label={words.confirm}
            onPress={handleConfirm}
          />
        )}
      </CrossFade>
    </ShowcaseSheet>
  )
}

function readAnnouncement(isDelivered: boolean) {
  if (isDelivered) {
    return `${words.deliveredTitle}, ${words.deliveredDetail}`
  }

  return ''
}

const styles = StyleSheet.create({
  receipt: {
    gap: 24,
  },
  heading: {
    gap: 4,
  },
  delivered: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  check: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: design.primary,
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  recipient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: design.border,
  },
  name: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  signing: {
    gap: 4,
  },
  // As large as the pad, with an edge as wide as its border.
  ink: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    aspectRatio: SIGNATURE_WIDTH / SIGNATURE_HEIGHT,
    padding: 1,
    pointerEvents: 'none',
  },
  untouchable: {
    pointerEvents: 'none',
  },
  missing: {
    color: design.destructiveInk,
    fontSize: 13,
  },
})
