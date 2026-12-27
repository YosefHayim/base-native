import { type ReactElement, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import { TextField } from './text-field'

interface InlineCtaActions {
  onSecondaryPress?: () => void
  onPrimaryPress?: () => void
  layout: 'actions'
  title: string
  description: string
  secondaryLabel: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaImage {
  onPrimaryPress?: () => void
  layout: 'image'
  title: string
  description: string
  imageLabel: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaEmail {
  onSubmit?: (address: string) => void
  layout: 'email'
  title: string
  description: string
  fieldLabel: string
  placeholder: string
  submitLabel: string
  confirmation: string
  entrance?: EntrancePreset
}

interface InlineCtaChangePlan {
  onPrimaryPress?: () => void
  layout: 'changePlan'
  title: string
  planName: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaUpgrade {
  onPrimaryPress?: () => void
  layout: 'upgrade'
  title: string
  priceLine: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaPayment {
  onPrimaryPress?: () => void
  layout: 'payment'
  title: string
  cardLine: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaReceipt {
  onPrimaryPress?: () => void
  layout: 'receipt'
  title: string
  fileName: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaPlacement {
  style?: StyleProp<ViewStyle>
}

export type InlineCtaProps = InlineCtaPlacement &
  (
    | InlineCtaActions
    | InlineCtaImage
    | InlineCtaEmail
    | InlineCtaChangePlan
    | InlineCtaUpgrade
    | InlineCtaPayment
    | InlineCtaReceipt
  )

interface EmailDraft {
  typedAddress: string
  isAddressSent: boolean
  fieldLineHeight: number
  onFieldLineLayout: (event: LayoutChangeEvent) => void
  onTypeAddress: (nextAddress: string) => void
  onSubmitAddress: () => void
}

interface CtaButton {
  id: string
  label: string
  onPress: () => void
  variant: 'primary' | 'secondary'
}

function ignorePress() {}

function showCtaButton(actionButton: CtaButton) {
  return (
    <Button
      key={actionButton.id}
      label={actionButton.label}
      onPress={actionButton.onPress}
      size="sm"
      variant={actionButton.variant}
    />
  )
}

function showActions(actions: InlineCtaActions, looks: Looks): ReactElement {
  const actionButtons: readonly CtaButton[] = [
    {
      id: 'secondary',
      label: actions.secondaryLabel,
      onPress: actions.onSecondaryPress ?? ignorePress,
      variant: 'secondary',
    },
    {
      id: 'primary',
      label: actions.primaryLabel,
      onPress: actions.onPrimaryPress ?? ignorePress,
      variant: 'primary',
    },
  ]

  const shownButtons = actionButtons.map(showCtaButton)

  return (
    <View style={looks.beside}>
      <View style={looks.copy}>
        <Text style={looks.title}>{actions.title}</Text>
        <Text style={looks.supporting}>{actions.description}</Text>
      </View>

      <View style={looks.buttons}>{shownButtons}</View>
    </View>
  )
}

function showImage(image: InlineCtaImage, looks: Looks): ReactElement {
  return (
    <View style={looks.beside}>
      <View style={looks.imagePanel}>
        <Text style={looks.imageMark}>{image.imageLabel}</Text>
      </View>

      <View style={looks.copy}>
        <Text style={looks.title}>{image.title}</Text>
        <Text style={looks.supporting}>{image.description}</Text>
      </View>

      <Button
        label={image.primaryLabel}
        onPress={image.onPrimaryPress ?? ignorePress}
        size="sm"
      />
    </View>
  )
}

function showEmailFollowUp(
  email: InlineCtaEmail,
  draft: EmailDraft,
  looks: Looks,
): ReactElement {
  const isNoteSent = draft.isAddressSent

  if (isNoteSent) {
    // The message takes the field's room, so the box keeps its height.
    const room = StyleSheet.create({
      held: { minHeight: draft.fieldLineHeight },
    })

    return (
      <View style={[looks.sentLine, room.held]}>
        <Text style={looks.confirmation}>{email.confirmation}</Text>
      </View>
    )
  }

  return (
    <View onLayout={draft.onFieldLineLayout} style={looks.fieldLine}>
      <View style={looks.grow}>
        <TextField
          kind="email"
          label={email.fieldLabel}
          placeholder={email.placeholder}
          value={draft.typedAddress}
          onChangeText={draft.onTypeAddress}
        />
      </View>

      <Button label={email.submitLabel} onPress={draft.onSubmitAddress} />
    </View>
  )
}

function showEmail(
  email: InlineCtaEmail,
  draft: EmailDraft,
  looks: Looks,
): ReactElement {
  const followUp = showEmailFollowUp(email, draft, looks)

  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{email.title}</Text>
      <Text style={looks.supporting}>{email.description}</Text>
      {followUp}
    </View>
  )
}

function showChangePlan(plan: InlineCtaChangePlan, looks: Looks): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{plan.title}</Text>

      <View style={looks.inset}>
        <Text style={looks.planName}>{plan.planName}</Text>
        <Button
          label={plan.primaryLabel}
          onPress={plan.onPrimaryPress ?? ignorePress}
          size="sm"
        />
      </View>
    </View>
  )
}

function showUpgrade(upgrade: InlineCtaUpgrade, looks: Looks): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{upgrade.title}</Text>
      <Text style={looks.price}>{upgrade.priceLine}</Text>

      <View style={looks.buttonStart}>
        <Button
          label={upgrade.primaryLabel}
          onPress={upgrade.onPrimaryPress ?? ignorePress}
          size="sm"
        />
      </View>
    </View>
  )
}

function showPayment(payment: InlineCtaPayment, looks: Looks): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{payment.title}</Text>

      <View style={looks.inset}>
        <View accessible={false} style={looks.cardChip} />
        <Text style={looks.cardLine}>{payment.cardLine}</Text>
        <Button
          label={payment.primaryLabel}
          onPress={payment.onPrimaryPress ?? ignorePress}
          size="sm"
        />
      </View>
    </View>
  )
}

function showReceipt(receipt: InlineCtaReceipt, looks: Looks): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{receipt.title}</Text>

      <View style={looks.fileLine}>
        <Text style={looks.fileName}>{receipt.fileName}</Text>
        <Button
          label={receipt.primaryLabel}
          onPress={receipt.onPrimaryPress ?? ignorePress}
          size="sm"
        />
      </View>
    </View>
  )
}

export function InlineCta(cta: InlineCtaProps) {
  const looks = useLooks(describeLooks)
  const entrance = cta.entrance
  const [typedAddress, setTypedAddress] = useState('')
  const [isAddressSent, setIsAddressSent] = useState(false)
  const [fieldLineHeight, setFieldLineHeight] = useState(0)

  function handleFieldLineLayout(event: LayoutChangeEvent) {
    setFieldLineHeight(event.nativeEvent.layout.height)
  }

  function handleTypeAddress(nextAddress: string) {
    setTypedAddress(nextAddress)
  }

  function handleSubmitAddress() {
    const isAlreadySent = isAddressSent

    if (isAlreadySent) {
      return
    }

    const isAddressEmpty = typedAddress == ''

    if (isAddressEmpty) {
      return
    }

    setIsAddressSent(true)

    if (cta.layout == 'email') {
      cta.onSubmit?.(typedAddress)
    }
  }

  const draft = {
    fieldLineHeight,
    isAddressSent,
    typedAddress,
    onFieldLineLayout: handleFieldLineLayout,
    onSubmitAddress: handleSubmitAddress,
    onTypeAddress: handleTypeAddress,
  }

  return (
    <Entrance preset={entrance} style={[looks.card, cta.style]}>
      {showArrangement(cta, draft, looks)}
    </Entrance>
  )
}

const ROW_DIRECTION = 'row' as const
const CENTER_ALIGN = 'center' as const
const STRONG_WEIGHT = '600' as const
const inlineCtaMaxWidth = 640
const cardBorderWidth = 1
const copyFlex = 1
// With less room than this, the buttons wrap below instead of squeezing text.
const copyComfortWidth = 220
const fieldComfortWidth = 200
const imagePanelWidth = 120
const imagePanelHeight = 88
const cardChipWidth = 36
const cardChipHeight = 24

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      width: '100%',
      maxWidth: inlineCtaMaxWidth,
      padding: design.dialogPadding,
      borderWidth: cardBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    beside: {
      flexDirection: ROW_DIRECTION,
      flexWrap: 'wrap',
      alignItems: CENTER_ALIGN,
      gap: design.dialogGap,
    },
    stack: {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: design.dialogGap,
    },
    copy: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      flexBasis: copyComfortWidth,
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    supporting: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    buttons: {
      flexShrink: copyFlex,
      flexDirection: ROW_DIRECTION,
      alignItems: CENTER_ALIGN,
      gap: design.actionGap,
    },
    imagePanel: {
      flexShrink: copyFlex,
      width: imagePanelWidth,
      height: imagePanelHeight,
      alignItems: CENTER_ALIGN,
      justifyContent: CENTER_ALIGN,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    imageMark: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: STRONG_WEIGHT,
      textAlign: CENTER_ALIGN,
    },
    fieldLine: {
      flexDirection: ROW_DIRECTION,
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      gap: design.actionGap,
    },
    grow: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      flexBasis: fieldComfortWidth,
    },
    sentLine: {
      justifyContent: CENTER_ALIGN,
    },
    confirmation: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: STRONG_WEIGHT,
    },
    inset: {
      flexWrap: 'wrap',
      flexDirection: ROW_DIRECTION,
      alignItems: CENTER_ALIGN,
      gap: design.dialogGap,
      padding: design.dialogGap,
      borderWidth: cardBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
    },
    planName: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: STRONG_WEIGHT,
    },
    price: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: STRONG_WEIGHT,
    },
    buttonStart: {
      alignSelf: 'flex-start',
    },
    cardChip: {
      width: cardChipWidth,
      height: cardChipHeight,
      borderWidth: cardBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    cardLine: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    fileLine: {
      flexWrap: 'wrap',
      flexDirection: ROW_DIRECTION,
      alignItems: CENTER_ALIGN,
      gap: design.dialogGap,
      padding: design.dialogGap,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    fileName: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function showArrangement(
  cta: InlineCtaProps,
  draft: EmailDraft,
  looks: Looks,
): ReactElement {
  switch (cta.layout) {
    case 'actions':
      return showActions(cta, looks)

    case 'image':
      return showImage(cta, looks)

    case 'email':
      return showEmail(cta, draft, looks)

    case 'changePlan':
      return showChangePlan(cta, looks)

    case 'upgrade':
      return showUpgrade(cta, looks)

    case 'payment':
      return showPayment(cta, looks)

    case 'receipt':
      return showReceipt(cta, looks)
  }
}

prepareLooks(describeLooks)
