import { type ReactElement, type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

const formMaxWidth = 384

const looks = StyleSheet.create({
  page: {
    alignSelf: 'center',
    gap: theme.dialogGap,
    maxWidth: formMaxWidth,
    width: '100%',
  },
  heading: {
    gap: theme.actionGap,
    width: '100%',
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  note: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
})

export type ForgotPasswordStep =
  | 'askEmail'
  | 'checkInbox'
  | 'setPassword'
  | 'success'

interface ForgotPasswordLabels {
  askTitle: string
  askDescription: string
  emailLabel: string
  emailPlaceholder: string
  sendLabel: string
  sentLine: string
  inboxTitle: string
  inboxLine: string
  resendLabel: string
  setTitle: string
  setDescription: string
  passwordLabel: string
  passwordPlaceholder: string
  confirmLabel: string
  confirmPlaceholder: string
  saveLabel: string
  savedTitle: string
  savedLine: string
  continueLabel: string
  backLabel: string
}

interface ForgotPasswordProps {
  labels: ForgotPasswordLabels
  step: ForgotPasswordStep
  entrance?: EntrancePreset
}

interface ForgotPasswordStepProps {
  labels: ForgotPasswordLabels
}

interface ResetPageProps {
  backLabel: string
  children: ReactNode
  description: string
  title: string
}

interface SentNoteProps {
  isVisible: boolean
  sentLine: string
}

interface PasswordControl {
  id: string
  label: string
  onType: (nextPassword: string) => void
  placeholder: string
  typedPassword: string
}

function ResetPage({
  backLabel,
  children,
  description,
  title,
}: ResetPageProps) {
  return (
    <View style={looks.page}>
      <View style={looks.heading}>
        <Text style={looks.title}>{title}</Text>
        <Text style={looks.description}>{description}</Text>
      </View>

      {children}

      <Button label={backLabel} variant="link" />
    </View>
  )
}

function SentNote({ isVisible, sentLine }: SentNoteProps) {
  const isNoteHidden = isVisible == false

  if (isNoteHidden) {
    return null
  }

  return <Text style={looks.note}>{sentLine}</Text>
}

function showPasswordControl(passwordControl: PasswordControl) {
  return (
    <TextField
      key={passwordControl.id}
      fieldKind="password"
      label={passwordControl.label}
      placeholder={passwordControl.placeholder}
      typedText={passwordControl.typedPassword}
      onType={passwordControl.onType}
    />
  )
}

function AskEmail({ labels }: ForgotPasswordStepProps) {
  const [email, setEmail] = useState('')
  const [isLinkRequested, setIsLinkRequested] = useState(false)

  function handleEmailType(nextEmail: string) {
    setEmail(nextEmail)
  }

  function handleSendPress() {
    setIsLinkRequested(true)
  }

  return (
    <ResetPage
      backLabel={labels.backLabel}
      description={labels.askDescription}
      title={labels.askTitle}
    >
      <TextField
        fieldKind="email"
        label={labels.emailLabel}
        placeholder={labels.emailPlaceholder}
        typedText={email}
        onType={handleEmailType}
      />

      <Button label={labels.sendLabel} onPress={handleSendPress} />

      <SentNote isVisible={isLinkRequested} sentLine={labels.sentLine} />
    </ResetPage>
  )
}

function CheckInbox({ labels }: ForgotPasswordStepProps) {
  return (
    <ResetPage
      backLabel={labels.backLabel}
      description={labels.inboxLine}
      title={labels.inboxTitle}
    >
      <Button label={labels.resendLabel} />
    </ResetPage>
  )
}

function SetPassword({ labels }: ForgotPasswordStepProps) {
  const [password, setPassword] = useState('')
  const [confirmedPassword, setConfirmedPassword] = useState('')

  function handlePasswordType(nextPassword: string) {
    setPassword(nextPassword)
  }

  function handleConfirmType(nextConfirmedPassword: string) {
    setConfirmedPassword(nextConfirmedPassword)
  }

  const passwordControls: readonly PasswordControl[] = [
    {
      id: 'password',
      label: labels.passwordLabel,
      onType: handlePasswordType,
      placeholder: labels.passwordPlaceholder,
      typedPassword: password,
    },
    {
      id: 'confirm',
      label: labels.confirmLabel,
      onType: handleConfirmType,
      placeholder: labels.confirmPlaceholder,
      typedPassword: confirmedPassword,
    },
  ]

  return (
    <ResetPage
      backLabel={labels.backLabel}
      description={labels.setDescription}
      title={labels.setTitle}
    >
      {passwordControls.map(showPasswordControl)}

      <Button label={labels.saveLabel} />
    </ResetPage>
  )
}

function PasswordSaved({ labels }: ForgotPasswordStepProps) {
  return (
    <ResetPage
      backLabel={labels.backLabel}
      description={labels.savedLine}
      title={labels.savedTitle}
    >
      <Button label={labels.continueLabel} />
    </ResetPage>
  )
}

export function ForgotPassword({
  labels,
  step,
  entrance = 'rise',
}: ForgotPasswordProps): ReactElement {
  switch (step) {
    case 'askEmail':
      return (
        <Entrance preset={entrance}>
          <AskEmail labels={labels} />
        </Entrance>
      )

    case 'checkInbox':
      return (
        <Entrance preset={entrance}>
          <CheckInbox labels={labels} />
        </Entrance>
      )

    case 'setPassword':
      return (
        <Entrance preset={entrance}>
          <SetPassword labels={labels} />
        </Entrance>
      )

    case 'success':
      return (
        <Entrance preset={entrance}>
          <PasswordSaved labels={labels} />
        </Entrance>
      )
  }
}
