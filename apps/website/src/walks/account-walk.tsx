import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { StyleSheet, View } from 'react-native'
import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { InviteScreen } from 'touchmade/invite-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'
import { QuestionsScreen } from 'touchmade/questions-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import {
  type TwoFactorCheck,
  TwoFactorScreen,
} from 'touchmade/two-factor-screen'
import { UnlockScreen } from 'touchmade/unlock-screen'
import { WelcomeScreen } from 'touchmade/welcome-screen'

import { exampleApp, waitLikeANetwork } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { boardQuestions } from '@/docs/example-apps/team-board-example'
import { welcomePages } from '@/docs/example-apps/welcome-pictures-example'

import copy from './account.json'
import { writeHint } from './account-hints'
import {
  PhoneQuestion,
  QUESTION_MILLISECONDS,
  type Question,
} from './account-question'
import { type AccountStart, readFirstName } from './account-rules'
import {
  AccountSettings,
  GrowingBoard,
  HomeScreen,
  LegalSheet,
  NotificationsScreen,
  PhoneSettings,
} from './account-screens'
import {
  type AccountScreen,
  listFirstScreens,
  nameScreen,
} from './account-steps'
import {
  type MovesLike,
  pickOwnMoves,
  type ScreenMovement,
} from './screen-movements'
import { type ScreenMoves, ScreenStack, useScreenStack } from './screen-stack'
import { useAccount } from './use-account'

type AccountMoves = ScreenMoves<AccountScreen>

interface AccountWalkProps {
  startsAt: AccountStart
  insets: ScreenInsets
  // What helps on the screen in front, for the page around the phone.
  onHintChange: (hint: string) => void
  // Whether somebody has left the screen where the app started.
  onAwayChange: (isAway: boolean) => void
  // The way this device moves its screens.
  movesLike?: MovesLike
  // For a back button outside the app, as in a browser. Null: nothing to leave.
  onBackChange?: (goBack: (() => void) | null) => void
}

// A right code or a known face stays in sight for a moment.
const GOOD_NEWS_MILLISECONDS = 650
const RESEND_SECONDS = 10

// From the first page to a board that is set up, and every way back in.
export function AccountWalk({
  startsAt,
  insets,
  onHintChange,
  onAwayChange,
  movesLike = pickOwnMoves(),
  onBackChange,
}: AccountWalkProps) {
  const server = useAccount(startsAt)
  const { member } = server
  const [question, setQuestion] = useState<Question | null>(null)
  const [hasOpenCodes, setHasOpenCodes] = useState(false)
  // Leaves the recovery codes, once somebody has said that they want to.
  const leaveCodes = useRef(function nothingToLeave() {})

  let firstMovement: ScreenMovement = 'push'

  if (startsAt == 'unlock') {
    firstMovement = 'cover'
  }

  const stack = useScreenStack<AccountScreen>(listFirstScreens(startsAt), {
    firstMovement,
    canLeave({ name }) {
      if (name == 'two-factor') {
        return hasOpenCodes == false
      }

      return name != 'unlock' && name != 'pin'
    },
    onStay({ name }) {
      if (name == 'two-factor') {
        askAboutCodes()
      }
    },
  })
  const { topScreen } = stack

  const isAway = stack.isAtStart == false
  const isLocked = topScreen?.name == 'unlock' || topScreen?.name == 'pin'
  const canGoBack = stack.canGoBack && isLocked == false && question == null
  const hint = writeHint({ screen: topScreen, server, hasOpenCodes })

  const tellAway = useEffectEvent(onAwayChange)
  const tellHint = useEffectEvent(onHintChange)
  const closeInFront = useRef(function nothingToClose() {})

  useLayoutEffect(function rememberInFront() {
    closeInFront.current = function goBack() {
      stack.close(stack.topId)
    }
  })

  const tellBack = useEffectEvent(function tellBack(isPossible: boolean) {
    if (isPossible) {
      onBackChange?.(function goBack() {
        closeInFront.current()
      })
      return
    }

    onBackChange?.(null)
  })

  useLayoutEffect(
    function followHint() {
      tellHint(hint)
    },
    [hint],
  )

  useEffect(
    function followAway() {
      tellAway(isAway)
    },
    [isAway],
  )

  useEffect(
    function followBack() {
      tellBack(canGoBack)
    },
    [canGoBack],
  )

  function askAboutCodes() {
    setQuestion({
      ...copy.codesQuestion,
      onAnswer(isStaying) {
        setQuestion(null)

        if (isStaying == false) {
          setHasOpenCodes(false)
          leaveCodes.current()
        }
      },
    })
  }

  // Ends with what somebody answered to the phone.
  function askThePhone() {
    return new Promise<boolean>(function waitForAnswer(finish) {
      setQuestion({
        ...copy.phoneQuestion,
        onAnswer(isAllowed) {
          setQuestion(null)
          // The next screen comes once the question has faded away.
          setTimeout(finish, QUESTION_MILLISECONDS, isAllowed)
        },
      })
    })
  }

  function listWaysFromApp(moves: AccountMoves) {
    return {
      invite() {
        moves.open({ name: 'invite' })
      },
      secondStep() {
        moves.open({ name: 'two-factor', openedFrom: 'app' })
      },
      notifications() {
        if (member.notifications == 'allowed') {
          moves.open({ name: 'phone-settings', openedFrom: 'app' })
          return
        }

        moves.open({ name: 'notifications', openedFrom: 'app' })
      },
    }
  }

  function showSignUp(
    { hasWayBack }: AccountScreen & { name: 'sign-up' },
    moves: AccountMoves,
  ) {
    function goOnWithoutCode() {
      server.signUpWithoutCode()
      moves.startOver({ name: 'questions' })
    }

    return (
      <SignUpScreen
        insets={insets}
        ways={['apple', 'google']}
        onSignInWith={goOnWithoutCode}
        onPrivacy={function openPrivacy() {
          moves.open({ name: 'legal', text: 'privacy' }, 'sheet')
        }}
        onSignIn={function openSignIn() {
          moves.replace({
            name: 'sign-in',
            hasWayBack,
            email: member.account.email,
          })
        }}
        onSignUp={async function signUp(typedAccount) {
          await server.signUp(typedAccount)
          moves.open({
            name: 'email-code',
            email: typedAccount.email,
            leadsTo: 'first-days',
          })
        }}
        onTerms={function openTerms() {
          moves.open({ name: 'legal', text: 'terms' }, 'sheet')
        }}
        {...(hasWayBack && { onBack: moves.goBack })}
      />
    )
  }

  function showSignIn(
    { hasWayBack, email }: AccountScreen & { name: 'sign-in' },
    moves: AccountMoves,
  ) {
    function openHome() {
      moves.startOver({ name: 'home' })
    }

    return (
      <SignInScreen
        defaultEmail={email}
        insets={insets}
        ways={['apple', 'google', 'passkey']}
        onForgotPassword={function openForgotPassword(typedEmail) {
          moves.open({ name: 'forgot-password', email: typedEmail })
        }}
        onSignInWith={openHome}
        onSignIn={async function signIn(typed) {
          const problem = await server.signIn(typed)

          if (problem == null) {
            openHome()
          }

          return problem
        }}
        onSignUp={function openSignUp() {
          moves.replace({ name: 'sign-up', hasWayBack })
        }}
        {...(hasWayBack && { onBack: moves.goBack })}
      />
    )
  }

  function showEmailCode(
    { email, leadsTo }: AccountScreen & { name: 'email-code' },
    moves: AccountMoves,
  ) {
    return (
      <EmailCodeScreen
        autoFocus={false}
        email={email}
        insets={insets}
        resendSeconds={RESEND_SECONDS}
        onBack={moves.goBack}
        onChangeEmail={moves.goBack}
        onCheck={async function checkCode(typedCode) {
          const problem = await server.checkEmailCode(typedCode)

          if (problem != null) {
            return problem
          }

          if (leadsTo == 'first-days') {
            server.finishSignUp()
          }

          setTimeout(function goOn() {
            if (leadsTo == 'first-days') {
              moves.startOver({ name: 'two-factor', openedFrom: 'first-days' })
              return
            }

            moves.replace({ name: 'new-password', openedFrom: 'sign-in' })
          }, GOOD_NEWS_MILLISECONDS)

          return undefined
        }}
        onResend={server.sendCode}
      />
    )
  }

  function showTwoFactor(
    { openedFrom }: AccountScreen & { name: 'two-factor' },
    moves: AccountMoves,
  ) {
    const { email } = member.account

    function turnOn() {
      server.change({ hasSecondStep: true })
      setHasOpenCodes(true)
      leaveCodes.current = moves.goBack

      return { recoveryCodes: copy.secondStep.recoveryCodes }
    }

    async function checkCode({ code }: TwoFactorCheck) {
      await waitLikeANetwork()

      if (code == copy.secondStep.code) {
        return turnOn()
      }

      return { message: copy.messages.wrongSecondCode }
    }

    return (
      <TwoFactorScreen
        account={email}
        autoFocus={false}
        defaultPhone={copy.secondStep.phone}
        insets={insets}
        onCheckCode={checkCode}
        onDone={function finish() {
          setHasOpenCodes(false)

          if (openedFrom == 'app') {
            moves.goBack()
            return
          }

          moves.replace({ name: 'questions' })
        }}
        onMakeKey={async function makeKey() {
          await waitLikeANetwork()

          return { key: copy.secondStep.key, address: writeKeyAddress(email) }
        }}
        onPasskey={async function makePasskey() {
          await waitLikeANetwork()

          return turnOn()
        }}
        onSaveCodes={exampleApp.saysYes}
        onSendText={exampleApp.saysYes}
        {...(openedFrom == 'app' && { onBack: moves.goBack })}
      />
    )
  }

  function showNotifications(
    { openedFrom }: AccountScreen & { name: 'notifications' },
    moves: AccountMoves,
  ) {
    function goOn() {
      if (openedFrom == 'app') {
        moves.goBack()
        return
      }

      moves.open({ name: 'privacy', openedFrom })
    }

    return (
      <NotificationsScreen
        insets={insets}
        member={member}
        onAsk={async function ask() {
          if (member.notifications == 'allowed') {
            goOn()
            return
          }

          const isAllowed = await askThePhone()

          if (isAllowed == false) {
            server.change({ notifications: 'refused' })
            return
          }

          server.change({ notifications: 'allowed' })
          goOn()
        }}
        onBack={moves.goBack}
        onGoWithout={goOn}
        onOpenSettings={function openPhoneSettings() {
          if (openedFrom == 'app') {
            moves.replace({ name: 'phone-settings', openedFrom })
            return
          }

          moves.open({ name: 'phone-settings', openedFrom })
        }}
      />
    )
  }

  function showPrivacy(
    { openedFrom }: AccountScreen & { name: 'privacy' },
    moves: AccountMoves,
  ) {
    return (
      <PrivacyChoicesScreen
        insets={insets}
        purposes={copy.privacy.purposes}
        savedIds={member.privacyIds ?? undefined}
        onBack={moves.goBack}
        onDone={function finish() {
          if (openedFrom == 'app') {
            moves.goBack()
            return
          }

          moves.startOver({ name: 'home' })
        }}
        onPolicy={function openPolicy() {
          moves.open({ name: 'legal', text: 'privacy' }, 'sheet')
        }}
        onSave={async function save(privacyIds) {
          await waitLikeANetwork()
          server.change({ privacyIds })
        }}
      />
    )
  }

  function showLock(kind: 'face' | 'pin', moves: AccountMoves) {
    function openSignIn(email: string) {
      moves.open({ name: 'sign-in', hasWayBack: true, email })
    }

    // The app is still where it was, below the lock.
    function openSoon() {
      setTimeout(moves.goBack, GOOD_NEWS_MILLISECONDS)
    }

    const person = giveFace({ name: readFirstName(member.account.name) })

    if (kind == 'face') {
      return (
        <UnlockScreen
          asksAtOnce={false}
          insets={insets}
          kind="face"
          person={person}
          words={{ usePassword: copy.unlock.usePin }}
          onNotMe={function openEmptySignIn() {
            openSignIn('')
          }}
          onUnlock={async function lookAtFace() {
            await waitLikeANetwork()
            openSoon()
          }}
          onUsePassword={function openPin() {
            moves.replace({ name: 'pin' }, 'cover')
          }}
        />
      )
    }

    return (
      <UnlockScreen
        insets={insets}
        kind="pin"
        person={person}
        onNotMe={function openEmptySignIn() {
          openSignIn('')
        }}
        onUnlock={async function checkPin(typedPin) {
          const problem = await server.checkPin(typedPin)

          if (problem == null) {
            openSoon()
          }

          return problem
        }}
        onUsePassword={function openOwnSignIn() {
          openSignIn(member.account.email)
        }}
      />
    )
  }

  function showScreen(
    screen: AccountScreen,
    moves: AccountMoves,
    screenInsets: ScreenInsets,
  ) {
    switch (screen.name) {
      case 'welcome':
        return (
          <WelcomeScreen
            insets={insets}
            pages={welcomePages}
            onSignIn={function openSignIn() {
              moves.open({
                name: 'sign-in',
                hasWayBack: true,
                email: member.account.email,
              })
            }}
            onStart={function openSignUp() {
              moves.open({ name: 'sign-up', hasWayBack: true })
            }}
          />
        )

      case 'sign-up':
        return showSignUp(screen, moves)

      case 'sign-in':
        return showSignIn(screen, moves)

      case 'forgot-password':
        return (
          <ForgotPasswordScreen
            autoFocus={false}
            defaultEmail={screen.email}
            insets={insets}
            words={copy.forgotPassword}
            onBack={moves.goBack}
            onSend={async function sendCode({ email }) {
              await server.sendCode()
              moves.open({ name: 'email-code', email, leadsTo: 'new-password' })
            }}
          />
        )

      case 'email-code':
        return showEmailCode(screen, moves)

      case 'new-password':
        return (
          <NewPasswordScreen
            autoFocus={false}
            insets={insets}
            onBack={moves.goBack}
            onDone={function finish() {
              if (screen.openedFrom == 'app') {
                moves.goBack()
                return
              }

              moves.startOver({ name: 'home' })
            }}
            onSave={async function save({ password }) {
              await server.savePassword(password)
            }}
          />
        )

      case 'two-factor':
        return showTwoFactor(screen, moves)

      case 'questions':
        return (
          <QuestionsScreen
            autoFocus={false}
            defaultAnswers={member.answers}
            insets={insets}
            preview={function drawBoard(answers) {
              return <GrowingBoard answers={answers} member={member} />
            }}
            questions={boardQuestions}
            words={copy.questions}
            onAnswer={function keepAnswers(answers) {
              server.change({ answers })
            }}
            onDone={async function finish(answers) {
              await waitLikeANetwork()
              server.change({ answers })
              moves.open({ name: 'notifications', openedFrom: 'first-days' })
            }}
          />
        )

      case 'notifications':
        return showNotifications(screen, moves)

      case 'phone-settings':
        return (
          <PhoneSettings
            insets={insets}
            member={member}
            onBack={function returnToApp() {
              if (
                member.notifications == 'allowed' &&
                screen.openedFrom == 'first-days'
              ) {
                moves.replace({ name: 'privacy', openedFrom: 'first-days' })
                return
              }

              moves.goBack()
            }}
            onChange={function change(isAllowed) {
              if (isAllowed) {
                server.change({ notifications: 'allowed' })
                return
              }

              server.change({ notifications: 'refused' })
            }}
          />
        )

      case 'privacy':
        return showPrivacy(screen, moves)

      case 'home':
        return (
          <HomeScreen
            insets={insets}
            member={member}
            open={listWaysFromApp(moves)}
            onSettings={function openSettings() {
              moves.open({ name: 'settings' })
            }}
          />
        )

      case 'invite':
        return (
          <InviteScreen
            code={copy.invitation.code}
            friends={member.friends}
            insets={insets}
            link={copy.invitation.link}
            person={giveFace({ name: member.account.name })}
            words={copy.invite}
            onBack={moves.goBack}
            onShare={server.inviteFriends}
          />
        )

      case 'settings':
        return (
          <AccountSettings
            insets={insets}
            member={member}
            open={listWaysFromApp(moves)}
            onBack={moves.goBack}
            onFaceChange={function changeFace(opensWithFace) {
              server.change({ opensWithFace })
            }}
            onLock={function lock() {
              if (member.opensWithFace) {
                moves.open({ name: 'unlock' }, 'cover')
                return
              }

              moves.open({ name: 'pin' }, 'cover')
            }}
            onPassword={function openPassword() {
              moves.open({ name: 'new-password', openedFrom: 'app' })
            }}
            onPrivacy={function openPrivacy() {
              moves.open({ name: 'privacy', openedFrom: 'app' })
            }}
            onSignOut={function signOut() {
              moves.startOver({
                name: 'sign-in',
                hasWayBack: false,
                email: member.account.email,
              })
            }}
          />
        )

      case 'unlock':
        return showLock('face', moves)

      case 'pin':
        return showLock('pin', moves)

      case 'legal':
        return (
          <LegalSheet
            insets={screenInsets}
            text={screen.text}
            onBack={moves.goBack}
          />
        )
    }
  }

  return (
    <View style={styles.app}>
      <ScreenStack
        insets={insets}
        isCovered={question != null}
        movesLike={movesLike}
        nameScreen={nameScreen}
        showScreen={showScreen}
        stack={stack}
      />

      <PhoneQuestion question={question} />
    </View>
  )
}

// What the square of an authenticator app holds. It never leaves the screen.
function writeKeyAddress(email: string) {
  const { key } = copy.secondStep
  const label = encodeURIComponent(`${copy.appName}:${email}`)

  return `otpauth://totp/${label}?secret=${key}&issuer=${copy.appName}`
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
})
