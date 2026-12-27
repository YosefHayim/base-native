import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  SignaturePad,
  type SignatureStroke,
  writeSignatureSvg,
} from 'base-native/signature-pad'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { SvgXml } from 'react-native-svg'

import copy from '@/copy/signature-pad.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SignaturePadShowcase() {
  const [strokes, setStrokes] = useState<readonly SignatureStroke[]>([])
  const [isMissing, setIsMissing] = useState(false)
  const [isDelivered, setIsDelivered] = useState(false)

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

  function handleAgain() {
    setStrokes([])
    setIsDelivered(false)
  }

  if (isDelivered) {
    return (
      <ShowcaseSheet>
        <View style={looks.heading}>
          <Text style={looks.title}>{copy.showcase.deliveredTitle}</Text>
          <Text style={looks.line}>{copy.showcase.deliveredDetail}</Text>
        </View>

        <View
          accessibilityLabel={copy.showcase.pictureLabel}
          accessibilityRole="image"
          style={looks.receipt}
        >
          <SvgXml width="100%" xml={writeSignatureSvg(strokes)} />
        </View>

        <Button
          entrance="none"
          label={copy.showcase.again}
          onPress={handleAgain}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <Text style={looks.line}>{copy.showcase.detail}</Text>
      </View>

      <View style={looks.recipient}>
        <Text style={looks.line}>{copy.showcase.recipientLabel}</Text>
        <Text style={looks.name}>{copy.showcase.recipient}</Text>
      </View>

      <View style={looks.signing}>
        <SignaturePad
          entrance="none"
          invalid={isMissing}
          label={copy.label}
          onValueChange={handleSign}
          value={strokes}
        />

        {isMissing && (
          <Text accessibilityLiveRegion="polite" style={looks.missing}>
            {copy.showcase.missing}
          </Text>
        )}
      </View>

      <Button
        entrance="none"
        label={copy.showcase.confirm}
        onPress={handleConfirm}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
  missing: {
    color: design.destructive,
    fontSize: 13,
  },
  receipt: {
    aspectRatio: 2.5,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    backgroundColor: design.qrPlate,
  },
})
