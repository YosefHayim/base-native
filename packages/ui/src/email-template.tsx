import { type ReactElement, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface EmailWords {
  actionLabel: string
  greeting: string
  line: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface EmailWelcomeProps extends EmailWords {
  kind: 'welcome'
}

interface EmailVerificationProps extends EmailWords {
  kind: 'verification'
  code: string
  confirmation: string
}

interface EmailVideoWelcomeProps extends EmailWords {
  kind: 'videoWelcome'
  playWord: string
}

interface EmailMockupProps extends EmailWords {
  kind: 'mockup'
}

type EmailTemplateProps =
  | EmailWelcomeProps
  | EmailVerificationProps
  | EmailVideoWelcomeProps
  | EmailMockupProps

interface EmailWelcomeBlockProps {
  actionLabel: string
  greeting: string
  line: string
  onPress: (() => void) | null
  style?: StyleProp<ViewStyle>
}

interface EmailActionProps {
  actionLabel: string
  onPress: (() => void) | null
}

interface EmailVerificationBlockProps {
  actionLabel: string
  code: string
  confirmation: string
  greeting: string
  line: string
}

interface EmailConfirmationProps {
  confirmation: string
  isConfirmed: boolean
}

interface EmailVideoBlockProps {
  actionLabel: string
  greeting: string
  line: string
  playWord: string
}

interface EmailMockupBlockProps {
  actionLabel: string
  greeting: string
  line: string
}

function EmailAction({ actionLabel, onPress }: EmailActionProps) {
  const isPressMissing = onPress == null

  if (isPressMissing) {
    return <Button label={actionLabel} />
  }

  return <Button label={actionLabel} onPress={onPress} />
}

function EmailWelcomeBlock({
  actionLabel,
  greeting,
  line,
  onPress,
  style,
}: EmailWelcomeBlockProps) {
  return (
    <View style={[looks.stack, style]}>
      <Text style={looks.greeting}>{greeting}</Text>
      <Text style={looks.line}>{line}</Text>

      <EmailAction actionLabel={actionLabel} onPress={onPress} />
    </View>
  )
}

function EmailConfirmation({
  confirmation,
  isConfirmed,
}: EmailConfirmationProps) {
  const isStillWaiting = isConfirmed == false

  if (isStillWaiting) {
    return null
  }

  return <Text style={looks.confirmation}>{confirmation}</Text>
}

function EmailVerificationBlock({
  actionLabel,
  code,
  confirmation,
  greeting,
  line,
}: EmailVerificationBlockProps) {
  const [isConfirmed, setIsConfirmed] = useState(false)

  function handleConfirmPress() {
    setIsConfirmed(true)
  }

  return (
    <View style={looks.stack}>
      <Text style={looks.greeting}>{greeting}</Text>

      <Text style={looks.line}>{line}</Text>

      <View style={looks.codePlate}>
        <Text style={looks.code}>{code}</Text>
      </View>

      <EmailAction actionLabel={actionLabel} onPress={handleConfirmPress} />

      <EmailConfirmation
        confirmation={confirmation}
        isConfirmed={isConfirmed}
      />
    </View>
  )
}

function EmailVideoBlock({
  actionLabel,
  greeting,
  line,
  playWord,
}: EmailVideoBlockProps) {
  return (
    <View style={looks.stack}>
      <View style={looks.videoPlate}>
        <Text style={looks.playWord}>{playWord}</Text>
      </View>

      <EmailWelcomeBlock
        actionLabel={actionLabel}
        greeting={greeting}
        line={line}
        onPress={null}
      />
    </View>
  )
}

function EmailMockupBlock({
  actionLabel,
  greeting,
  line,
}: EmailMockupBlockProps) {
  return (
    <View style={looks.mockupRow}>
      <View style={looks.mockupPlate} />

      <EmailWelcomeBlock
        actionLabel={actionLabel}
        greeting={greeting}
        line={line}
        onPress={null}
        style={looks.mockupCopy}
      />
    </View>
  )
}

function pickEmailFace(letter: EmailTemplateProps): ReactElement {
  switch (letter.kind) {
    case 'welcome':
      return (
        <EmailWelcomeBlock
          actionLabel={letter.actionLabel}
          greeting={letter.greeting}
          line={letter.line}
          onPress={null}
        />
      )

    case 'verification':
      return (
        <EmailVerificationBlock
          actionLabel={letter.actionLabel}
          code={letter.code}
          confirmation={letter.confirmation}
          greeting={letter.greeting}
          line={letter.line}
        />
      )

    case 'videoWelcome':
      return (
        <EmailVideoBlock
          actionLabel={letter.actionLabel}
          greeting={letter.greeting}
          line={letter.line}
          playWord={letter.playWord}
        />
      )

    case 'mockup':
      return (
        <EmailMockupBlock
          actionLabel={letter.actionLabel}
          greeting={letter.greeting}
          line={letter.line}
        />
      )
  }
}

export function EmailTemplate(letter: EmailTemplateProps) {
  const entrance = letter.entrance ?? 'rise'
  const face = pickEmailFace(letter)

  return (
    <Entrance preset={entrance} style={[looks.message, letter.style]}>
      <View style={[looks.message, letter.style]}>{face}</View>
    </Entrance>
  )
}

const messageBorderWidth = 1
const videoPlateHeight = 160
const mockupPlateWidth = 88
const mockupPlateMinHeight = 128
const codeLetterSpacing = 6
const copyFlex = 1

const looks = StyleSheet.create({
  message: {
    width: '100%',
    padding: theme.dialogPadding,
    borderWidth: messageBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  greeting: {
    alignSelf: 'stretch',
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  line: {
    alignSelf: 'stretch',
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
  },
  codePlate: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.actionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  code: {
    color: theme.secondaryForeground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    letterSpacing: codeLetterSpacing,
  },
  confirmation: {
    alignSelf: 'stretch',
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  videoPlate: {
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
    height: videoPlateHeight,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  playWord: {
    color: theme.secondaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  mockupRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: theme.dialogGap,
    width: '100%',
  },
  mockupPlate: {
    width: mockupPlateWidth,
    minHeight: mockupPlateMinHeight,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  mockupCopy: {
    flex: copyFlex,
  },
})
