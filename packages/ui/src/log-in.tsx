import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { Illustration } from './illustration'
import { SocialButton, type SocialPlatform } from './social-button'
import { TextField } from './text-field'
import { theme } from './theme'

export type LogInLayout = 'header' | 'card' | 'socialLeading' | 'illustration'

interface LogInLink {
  name: string
  sublinks: readonly string[]
}

interface LogInSocialChoice {
  label: string
  platform: SocialPlatform
}

interface LogInProps {
  closeMenuLabel: string
  confirmation: string
  currentCaption: string
  emailLabel: string
  emailPlaceholder: string
  heading: string
  layout: LogInLayout
  links: readonly LogInLink[]
  menuLabel: string
  orEmail: string
  passwordLabel: string
  passwordPlaceholder: string
  plateLine: string
  primaryAction: string
  productName: string
  secondaryAction: string
  socialChoices: readonly LogInSocialChoice[]
  submitLabel: string
  entrance?: EntrancePreset
}

interface LogInScreenProps {
  screen: LogInProps
}

interface LogInConfirmationProps {
  line: string | null
}

interface LogInNameProps {
  productName: string
}

function LogInConfirmation({ line }: LogInConfirmationProps) {
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
      {line}
    </Text>
  )
}

function LogInName({ productName }: LogInNameProps) {
  return <Text style={looks.productName}>{productName}</Text>
}

function LogInFields({ screen }: LogInScreenProps) {
  const [typedEmail, setTypedEmail] = useState('')
  const [typedPassword, setTypedPassword] = useState('')
  const [confirmationLine, setConfirmationLine] = useState<string | null>(null)

  function handleEmailType(nextEmail: string) {
    setTypedEmail(nextEmail)
  }

  function handlePasswordType(nextPassword: string) {
    setTypedPassword(nextPassword)
  }

  function handleSubmitPress() {
    setConfirmationLine(screen.confirmation)
  }

  return (
    <View style={looks.column}>
      <Text style={looks.heading}>{screen.heading}</Text>

      <TextField
        fieldKind="email"
        label={screen.emailLabel}
        placeholder={screen.emailPlaceholder}
        typedText={typedEmail}
        onType={handleEmailType}
      />

      <TextField
        fieldKind="password"
        label={screen.passwordLabel}
        placeholder={screen.passwordPlaceholder}
        typedText={typedPassword}
        onType={handlePasswordType}
      />

      <Button label={screen.submitLabel} onPress={handleSubmitPress} />

      <LogInConfirmation line={confirmationLine} />
    </View>
  )
}

function showSocialChoice(choice: LogInSocialChoice) {
  return (
    <SocialButton
      key={choice.platform}
      label={choice.label}
      platform={choice.platform}
      tone="gray"
    />
  )
}

function LogInSocialList({ screen }: LogInScreenProps) {
  const socialButtons = screen.socialChoices.map(showSocialChoice)

  return (
    <View style={looks.socialStack}>
      {socialButtons}

      <Text style={looks.orLine}>{screen.orEmail}</Text>
    </View>
  )
}

function LogInHeaderPage({ screen }: LogInScreenProps) {
  return (
    <View style={looks.frame}>
      <HeaderNavigation
        closeMenuLabel={screen.closeMenuLabel}
        currentCaption={screen.currentCaption}
        links={screen.links}
        menuLabel={screen.menuLabel}
        primaryAction={screen.primaryAction}
        productName={screen.productName}
        secondaryAction={screen.secondaryAction}
        tier="simple"
      />

      <View style={looks.formWell}>
        <View style={looks.columnLimit}>
          <LogInFields screen={screen} />
        </View>
      </View>
    </View>
  )
}

function LogInCardPage({ screen }: LogInScreenProps) {
  return (
    <View style={[looks.frame, looks.formWell]}>
      <View style={looks.card}>
        <LogInName productName={screen.productName} />

        <LogInFields screen={screen} />
      </View>
    </View>
  )
}

function LogInSocialPage({ screen }: LogInScreenProps) {
  return (
    <View style={[looks.frame, looks.formWell]}>
      <View style={looks.columnLimit}>
        <LogInName productName={screen.productName} />

        <LogInSocialList screen={screen} />

        <LogInFields screen={screen} />
      </View>
    </View>
  )
}

function LogInIllustrationPage({ screen }: LogInScreenProps) {
  return (
    <View style={[looks.frame, looks.split]}>
      <View style={looks.splitForm}>
        <LogInName productName={screen.productName} />

        <LogInFields screen={screen} />
      </View>

      <View style={looks.plate}>
        <Illustration entrance="none" size="md" subject="box" />

        <Text style={looks.plateLine}>{screen.plateLine}</Text>
      </View>
    </View>
  )
}

export function LogIn(screen: LogInProps): ReactElement {
  const entrance = screen.entrance ?? 'rise'

  switch (screen.layout) {
    case 'header':
      return (
        <Entrance preset={entrance} style={looks.frame}>
          <LogInHeaderPage screen={screen} />
        </Entrance>
      )

    case 'card':
      return (
        <Entrance preset={entrance} style={looks.frame}>
          <LogInCardPage screen={screen} />
        </Entrance>
      )

    case 'socialLeading':
      return (
        <Entrance preset={entrance} style={looks.frame}>
          <LogInSocialPage screen={screen} />
        </Entrance>
      )

    case 'illustration':
      return (
        <Entrance preset={entrance} style={looks.frame}>
          <LogInIllustrationPage screen={screen} />
        </Entrance>
      )
  }
}

const cardBorderWidth = 1
const formColumnWidth = 360
const pageWidth = 720
const plateMinHeight = 280
const splitBasis = 0
const splitShare = 1

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    width: pageWidth,
    maxWidth: '100%',
  },
  formWell: {
    alignItems: 'center',
    padding: theme.dialogPadding,
  },
  columnLimit: {
    width: formColumnWidth,
    maxWidth: '100%',
    gap: theme.dialogGap,
  },
  column: {
    gap: theme.dialogGap,
  },
  heading: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  productName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  socialStack: {
    gap: theme.actionGap,
  },
  orLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  card: {
    width: formColumnWidth,
    maxWidth: '100%',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderWidth: cardBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  split: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  splitForm: {
    flexGrow: splitShare,
    flexShrink: splitShare,
    flexBasis: splitBasis,
    justifyContent: 'center',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  plate: {
    flexGrow: splitShare,
    flexShrink: splitShare,
    flexBasis: splitBasis,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.dialogGap,
    minHeight: plateMinHeight,
    padding: theme.dialogPadding,
    backgroundColor: theme.secondary,
  },
  plateLine: {
    color: theme.secondaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
