import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

interface InlineCtaActions {
  layout: 'actions'
  title: string
  supporting: string
  secondaryLabel: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaImage {
  layout: 'image'
  title: string
  supporting: string
  imageLabel: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaEmail {
  layout: 'email'
  title: string
  supporting: string
  fieldLabel: string
  placeholder: string
  submitLabel: string
  confirmation: string
  entrance?: EntrancePreset
}

interface InlineCtaChangePlan {
  layout: 'changePlan'
  title: string
  planName: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaUpgrade {
  layout: 'upgrade'
  title: string
  priceLine: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaPayment {
  layout: 'payment'
  title: string
  cardLine: string
  primaryLabel: string
  entrance?: EntrancePreset
}

interface InlineCtaReceipt {
  layout: 'receipt'
  title: string
  fileName: string
  primaryLabel: string
  entrance?: EntrancePreset
}

export type InlineCtaProps =
  | InlineCtaActions
  | InlineCtaImage
  | InlineCtaEmail
  | InlineCtaChangePlan
  | InlineCtaUpgrade
  | InlineCtaPayment
  | InlineCtaReceipt

interface EmailDraft {
  typedAddress: string
  isAddressSent: boolean
  onTypeAddress: (nextAddress: string) => void
  onSubmitAddress: () => void
}

interface CtaButton {
  id: string
  label: string
  variant: 'primary' | 'secondary'
}

function showCtaButton(actionButton: CtaButton) {
  return (
    <Button
      key={actionButton.id}
      label={actionButton.label}
      size="small"
      variant={actionButton.variant}
    />
  )
}

function showActions(actions: InlineCtaActions): ReactElement {
  const actionButtons: readonly CtaButton[] = [
    {
      id: 'secondary',
      label: actions.secondaryLabel,
      variant: 'secondary',
    },
    {
      id: 'primary',
      label: actions.primaryLabel,
      variant: 'primary',
    },
  ]

  const shownButtons = actionButtons.map(showCtaButton)

  return (
    <View style={looks.beside}>
      <View style={looks.copy}>
        <Text style={looks.title}>{actions.title}</Text>
        <Text style={looks.supporting}>{actions.supporting}</Text>
      </View>

      <View style={looks.buttons}>{shownButtons}</View>
    </View>
  )
}

function showImage(image: InlineCtaImage): ReactElement {
  return (
    <View style={looks.beside}>
      <View style={looks.imagePanel}>
        <Text style={looks.imageMark}>{image.imageLabel}</Text>
      </View>

      <View style={looks.copy}>
        <Text style={looks.title}>{image.title}</Text>
        <Text style={looks.supporting}>{image.supporting}</Text>
      </View>

      <Button label={image.primaryLabel} size="small" />
    </View>
  )
}

function showEmailFollowUp(
  email: InlineCtaEmail,
  draft: EmailDraft,
): ReactElement {
  const isNoteSent = draft.isAddressSent

  if (isNoteSent) {
    return <Text style={looks.confirmation}>{email.confirmation}</Text>
  }

  return (
    <View style={looks.fieldLine}>
      <View style={looks.grow}>
        <TextField
          fieldKind="email"
          label={email.fieldLabel}
          placeholder={email.placeholder}
          typedText={draft.typedAddress}
          onType={draft.onTypeAddress}
        />
      </View>

      <Button label={email.submitLabel} onPress={draft.onSubmitAddress} />
    </View>
  )
}

function showEmail(email: InlineCtaEmail, draft: EmailDraft): ReactElement {
  const followUp = showEmailFollowUp(email, draft)

  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{email.title}</Text>
      <Text style={looks.supporting}>{email.supporting}</Text>
      {followUp}
    </View>
  )
}

function showChangePlan(plan: InlineCtaChangePlan): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{plan.title}</Text>

      <View style={looks.inset}>
        <Text style={looks.planName}>{plan.planName}</Text>
        <Button label={plan.primaryLabel} size="small" />
      </View>
    </View>
  )
}

function showUpgrade(upgrade: InlineCtaUpgrade): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{upgrade.title}</Text>
      <Text style={looks.price}>{upgrade.priceLine}</Text>

      <View style={looks.buttonStart}>
        <Button label={upgrade.primaryLabel} size="small" />
      </View>
    </View>
  )
}

function showPayment(payment: InlineCtaPayment): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{payment.title}</Text>

      <View style={looks.inset}>
        <View accessible={false} style={looks.cardChip} />
        <Text style={looks.cardLine}>{payment.cardLine}</Text>
        <Button label={payment.primaryLabel} size="small" />
      </View>
    </View>
  )
}

function showReceipt(receipt: InlineCtaReceipt): ReactElement {
  return (
    <View style={looks.stack}>
      <Text style={looks.title}>{receipt.title}</Text>

      <View style={looks.fileLine}>
        <Text style={looks.fileName}>{receipt.fileName}</Text>
        <Button label={receipt.primaryLabel} size="small" />
      </View>
    </View>
  )
}

export function InlineCta(cta: InlineCtaProps) {
  const entrance = cta.entrance ?? 'rise'
  const [typedAddress, setTypedAddress] = useState('')
  const [isAddressSent, setIsAddressSent] = useState(false)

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
  }

  const draft = {
    isAddressSent,
    typedAddress,
    onSubmitAddress: handleSubmitAddress,
    onTypeAddress: handleTypeAddress,
  }

  return (
    <Entrance preset={entrance} style={looks.card}>
      {showArrangement(cta, draft)}
    </Entrance>
  )
}

const ROW_DIRECTION = 'row' as const
const CENTER_ALIGN = 'center' as const
const STRONG_WEIGHT = '600' as const
const inlineCtaMaxWidth = 640
const cardBorderWidth = 1
const copyFlex = 1
const imagePanelWidth = 120
const imagePanelHeight = 88
const cardChipWidth = 36
const cardChipHeight = 24

const looks = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: inlineCtaMaxWidth,
    padding: theme.dialogPadding,
    borderWidth: cardBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  beside: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    gap: theme.dialogGap,
  },
  stack: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: theme.dialogGap,
  },
  copy: {
    flexGrow: copyFlex,
    flexShrink: copyFlex,
    gap: theme.captionGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  supporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  buttons: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    gap: theme.actionGap,
  },
  imagePanel: {
    width: imagePanelWidth,
    height: imagePanelHeight,
    alignItems: CENTER_ALIGN,
    justifyContent: CENTER_ALIGN,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  imageMark: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
    textAlign: CENTER_ALIGN,
  },
  fieldLine: {
    flexDirection: ROW_DIRECTION,
    alignItems: 'flex-end',
    gap: theme.actionGap,
  },
  grow: {
    flexGrow: copyFlex,
    flexShrink: copyFlex,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  inset: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    gap: theme.dialogGap,
    padding: theme.dialogGap,
    borderWidth: cardBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  planName: {
    flexGrow: copyFlex,
    flexShrink: copyFlex,
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  price: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  buttonStart: {
    alignSelf: 'flex-start',
  },
  cardChip: {
    width: cardChipWidth,
    height: cardChipHeight,
    borderWidth: cardBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  cardLine: {
    flexGrow: copyFlex,
    flexShrink: copyFlex,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  fileLine: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    gap: theme.dialogGap,
    padding: theme.dialogGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  fileName: {
    flexGrow: copyFlex,
    flexShrink: copyFlex,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function showArrangement(cta: InlineCtaProps, draft: EmailDraft): ReactElement {
  switch (cta.layout) {
    case 'actions':
      return showActions(cta)

    case 'image':
      return showImage(cta)

    case 'email':
      return showEmail(cta, draft)

    case 'changePlan':
      return showChangePlan(cta)

    case 'upgrade':
      return showUpgrade(cta)

    case 'payment':
      return showPayment(cta)

    case 'receipt':
      return showReceipt(cta)
  }
}
