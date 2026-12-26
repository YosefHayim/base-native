import { EmailCodeScreen } from 'base-native/email-code-screen'
import { ForgotPasswordScreen } from 'base-native/forgot-password-screen'
import { NewPasswordScreen } from 'base-native/new-password-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { SignInScreen } from 'base-native/sign-in-screen'
import { SignUpScreen } from 'base-native/sign-up-screen'
import { theme } from 'base-native/theme'
import { type ReactNode, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/account-flow.json'
import { docsColors } from '@/docs/docs-colors'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

type FlowStep = 'sign-in' | 'sign-up' | 'forgot' | 'code' | 'password' | 'home'

interface PhoneProps {
  name: string
  device?: 'iphone' | 'android'
  children: ReactNode
}

// Long enough to see the button wait, as on a real network.
async function waitLikeANetwork() {
  await new Promise(function wait(finish) {
    setTimeout(finish, 900)
  })
}

async function checkPassword({ password }: { password: string }) {
  await waitLikeANetwork()

  if (password == copy.rightPassword) {
    return undefined
  }

  return { field: 'password', message: copy.wrongPassword }
}

async function checkCode(code: string) {
  await waitLikeANetwork()

  if (code == copy.rightCode) {
    return undefined
  }

  return { message: copy.wrongCode }
}

export default function AccountFlowRoute() {
  return (
    <ScrollView contentContainerStyle={looks.page}>
      <Text style={looks.title}>{copy.title}</Text>
      <Text style={looks.line}>{copy.line}</Text>

      <View style={looks.phones}>
        <Phone name={copy.flowName}>
          <AccountFlow />
        </Phone>
        <Phone device="android" name={copy.signInName}>
          <SignInScreen
            onApple={waitLikeANetwork}
            onForgotPassword={waitLikeANetwork}
            onGoogle={waitLikeANetwork}
            onPasskey={waitLikeANetwork}
            onSignIn={checkPassword}
            onSignUp={waitLikeANetwork}
          />
        </Phone>
        <Phone name={copy.signUpName}>
          <SignUpScreen
            onApple={waitLikeANetwork}
            onBack={waitLikeANetwork}
            onGoogle={waitLikeANetwork}
            onPrivacy={waitLikeANetwork}
            onSignIn={waitLikeANetwork}
            onSignUp={waitLikeANetwork}
            onTerms={waitLikeANetwork}
          />
        </Phone>
        <Phone device="android" name={copy.forgotName}>
          <ForgotPasswordScreen
            autoFocus={false}
            defaultEmail={copy.email}
            onBack={waitLikeANetwork}
            onSend={waitLikeANetwork}
          />
        </Phone>
        <Phone name={copy.codeName}>
          <EmailCodeScreen
            autoFocus={false}
            email={copy.email}
            onBack={waitLikeANetwork}
            onChangeEmail={waitLikeANetwork}
            onCheck={checkCode}
            onResend={waitLikeANetwork}
          />
        </Phone>
        <Phone device="android" name={copy.passwordName}>
          <NewPasswordScreen
            autoFocus={false}
            onBack={waitLikeANetwork}
            onSave={waitLikeANetwork}
          />
        </Phone>
      </View>
    </ScrollView>
  )
}

function Phone({ name, device = 'iphone', children }: PhoneProps) {
  return (
    <View style={looks.phoneAndName}>
      <PhoneStage device={device}>{children}</PhoneStage>
      <Text style={looks.name}>{name}</Text>
    </View>
  )
}

function AccountFlow() {
  const [step, setStep] = useState<FlowStep>('sign-in')
  const [email, setEmail] = useState(copy.email)

  function goTo(nextStep: FlowStep) {
    return function go() {
      setStep(nextStep)
    }
  }

  async function signIn(typed: { email: string; password: string }) {
    const problem = await checkPassword(typed)

    if (problem == null) {
      setStep('home')
    }

    return problem
  }

  async function signUp(typed: { email: string }) {
    await waitLikeANetwork()
    setEmail(typed.email)
    setStep('home')
  }

  async function sendCode(typed: { email: string }) {
    await waitLikeANetwork()
    setEmail(typed.email)
    setStep('code')
  }

  async function takeCode(code: string) {
    const problem = await checkCode(code)

    if (problem == null) {
      setStep('password')
    }

    return problem
  }

  if (step == 'sign-in') {
    return (
      <SignInScreen
        defaultEmail={email}
        onApple={goTo('home')}
        onForgotPassword={goTo('forgot')}
        onGoogle={goTo('home')}
        onPasskey={goTo('home')}
        onSignIn={signIn}
        onSignUp={goTo('sign-up')}
      />
    )
  }

  if (step == 'sign-up') {
    return (
      <SignUpScreen
        onBack={goTo('sign-in')}
        onSignIn={goTo('sign-in')}
        onSignUp={signUp}
      />
    )
  }

  if (step == 'forgot') {
    return (
      <ForgotPasswordScreen
        defaultEmail={email}
        words={{ line: copy.codeLine, send: copy.sendCode }}
        onBack={goTo('sign-in')}
        onSend={sendCode}
      />
    )
  }

  if (step == 'code') {
    return (
      <EmailCodeScreen
        email={email}
        onBack={goTo('forgot')}
        onChangeEmail={goTo('forgot')}
        onCheck={takeCode}
        onResend={waitLikeANetwork}
      />
    )
  }

  if (step == 'password') {
    return (
      <NewPasswordScreen
        onBack={goTo('code')}
        onDone={goTo('home')}
        onSave={waitLikeANetwork}
      />
    )
  }

  return (
    <ScreenFrame
      footer={
        <ScreenButton
          label={copy.again}
          variant="outline"
          onPress={goTo('sign-in')}
        />
      }
      line={copy.homeLine}
      title={copy.homeTitle}
    />
  )
}

const looks = StyleSheet.create({
  page: {
    alignItems: 'center',
    paddingVertical: 72,
    paddingHorizontal: 24,
    backgroundColor: docsColors.stage,
  },
  title: {
    color: theme.foreground,
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: -1.6,
    textAlign: 'center',
  },
  line: {
    maxWidth: 560,
    paddingTop: 12,
    color: theme.mutedForeground,
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
  },
  phones: {
    maxWidth: 1360,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 72,
    rowGap: 96,
    paddingTop: 72,
  },
  phoneAndName: {
    alignItems: 'center',
    gap: 32,
  },
  name: {
    color: theme.mutedForeground,
    fontSize: 15,
    fontWeight: '500',
  },
})
