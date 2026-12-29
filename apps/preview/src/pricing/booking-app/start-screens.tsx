import { Pressable, StyleSheet, Text, View } from 'react-native'
import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { design } from 'touchmade/design'
import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { Illustration } from 'touchmade/illustration'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import { WelcomeScreen } from 'touchmade/welcome-screen'
import words from '@/copy/pricing.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { pickPlace } from '@/pricing/pick-place'
import { AppIcon, IconPattern } from './app-icon'
import { FactLine, phoneInsets, Sheet } from './screen-parts'
import { type AppScreenProps, doNothing, writeStory } from './story'

const copy = words.client

const LONGEST_LARGE_WORD = 9

export function Welcome({ business, onNext }: AppScreenProps) {
  const hasLongWord = business.name.split(' ').some(function isLong(word) {
    return word.length > LONGEST_LARGE_WORD
  })

  return (
    <View style={looks.welcome}>
      <IconPattern />

      <View style={looks.welcomeWords}>
        <Text
          numberOfLines={3}
          style={[looks.welcomeName, hasLongWord && looks.longWelcomeName]}
        >
          {business.name}
        </Text>
        <Text style={looks.welcomeLine}>{copy.welcomeLine}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        style={looks.welcomeButton}
        onPress={onNext}
      >
        <Text style={looks.welcomeButtonWords}>{copy.welcomeStart}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={looks.welcomeLink}
        onPress={onNext}
      >
        <Text style={looks.welcomeLinkWords}>{copy.welcomeSignIn}</Text>
      </Pressable>
    </View>
  )
}

export function Tour({ business, story, onNext }: AppScreenProps) {
  const pictures = [
    <FreeTimesPicture key="times" />,
    <MovePicture key="move" newTime={writeStory(copy.tourNewTime, story)} />,
    <View key="reminder" style={looks.picture}>
      <Notice
        business={business}
        line={writeStory(copy.notifyExampleLine, story)}
        title={writeStory(copy.tourReminder, story)}
      />
    </View>,
  ]

  const pages = copy.tour.map(function addPicture(page, place) {
    return { ...page, picture: pickPlace(pictures, place) }
  })

  return (
    <WelcomeScreen
      insets={phoneInsets}
      pages={pages}
      onSignIn={onNext}
      onStart={onNext}
    />
  )
}

const shownTimes = ['10:00', '11:00', '13:00', '14:30', '15:30', '17:00']
const takenTimes = ['10:00', '13:00', '17:00']
const chosenTime = '14:30'

function FreeTimesPicture() {
  return (
    <View style={looks.times}>
      {shownTimes.map(function showTime(time) {
        const isTaken = takenTimes.includes(time)
        const isChosen = time == chosenTime

        return (
          <View key={time} style={[looks.time, isChosen && looks.chosenTime]}>
            <Text
              style={[
                looks.timeWords,
                isTaken && looks.takenWords,
                isChosen && looks.chosenWords,
              ]}
            >
              {time}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

function MovePicture({ newTime }: { newTime: string }) {
  return (
    <View style={looks.picture}>
      <Sheet>
        <FactLine label={copy.moveFrom} text={copy.tourOldTime} />
        <FactLine isStrong={true} label={copy.moveTo} text={newTime} />
      </Sheet>
    </View>
  )
}

interface NoticeProps extends Pick<AppScreenProps, 'business'> {
  title: string
  line: string
}

// A message as the phone shows it, with the icon of the app.
export function Notice({ business, title, line }: NoticeProps) {
  return (
    <View style={looks.notice}>
      <AppIcon color={business.color} name={business.name} side={40} />
      <View style={looks.noticeWords}>
        <View style={looks.noticeHead}>
          <Text numberOfLines={1} style={looks.noticeTitle}>
            {title}
          </Text>
          <Text style={looks.noticeLine}>{copy.now}</Text>
        </View>
        <Text numberOfLines={2} style={looks.noticeLine}>
          {line}
        </Text>
      </View>
    </View>
  )
}

export function AllowNotifications({
  business,
  story,
  onNext,
}: AppScreenProps) {
  return (
    <AskPermissionScreen
      example={
        <Notice
          business={business}
          line={writeStory(copy.notifyExampleLine, story)}
          title={writeStory(copy.notifyExampleTitle, story)}
        />
      }
      insets={phoneInsets}
      line={copy.notifyLine}
      permission="notifications"
      picture={<Illustration entrance="none" subject="bell" />}
      title={copy.notifyTitle}
      words={{ next: copy.notifyNext }}
      onAllow={onNext}
      onLater={onNext}
    />
  )
}

export function SignUp({ onNext, onBack }: AppScreenProps) {
  async function handleSignUp() {
    await exampleApp.saysYes()
    onNext()
  }

  return (
    <SignUpScreen
      insets={phoneInsets}
      onBack={onBack}
      onPrivacy={doNothing}
      onSignIn={onNext}
      onSignUp={handleSignUp}
      words={{ agree: copy.signUpAgree }}
      onTerms={doNothing}
    />
  )
}

export function EmailCode({ onNext, onBack }: AppScreenProps) {
  async function handleCheck() {
    await exampleApp.saysYes()
    onNext()
  }

  return (
    <EmailCodeScreen
      autoFocus={false}
      email={copy.email}
      insets={phoneInsets}
      picture={<Illustration entrance="none" subject="inbox" />}
      onBack={onBack}
      onCheck={handleCheck}
      onResend={exampleApp.saysYes}
    />
  )
}

export function SignIn({ business, onNext, onBack }: AppScreenProps) {
  async function handleSignIn() {
    await exampleApp.saysYes()
    onNext()
  }

  return (
    <SignInScreen
      defaultEmail={copy.email}
      insets={phoneInsets}
      picture={
        <View style={looks.signInIcon}>
          <AppIcon color={business.color} name={business.name} side={56} />
        </View>
      }
      onApple={onNext}
      onBack={onBack}
      onForgotPassword={onNext}
      onSignIn={handleSignIn}
    />
  )
}

export function ForgotPassword({ onBack }: AppScreenProps) {
  return (
    <ForgotPasswordScreen
      autoFocus={false}
      defaultEmail={copy.email}
      insets={phoneInsets}
      picture={<Illustration entrance="none" subject="lock" />}
      onBack={onBack}
      onSend={exampleApp.saysYes}
    />
  )
}

const WHITE = '#ffffff'
const OWN_COLOR = 'var(--yours)'

const looks = StyleSheet.create({
  welcome: {
    flex: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    paddingHorizontal: 22,
    paddingBottom: 38,
    backgroundColor: OWN_COLOR,
  },
  welcomeWords: {
    marginBottom: 34,
  },
  welcomeName: {
    color: WHITE,
    fontSize: 52,
    fontWeight: '600',
    letterSpacing: -2.2,
    lineHeight: 54,
  },
  longWelcomeName: {
    fontSize: 34,
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  welcomeLine: {
    marginTop: 14,
    color: WHITE,
    fontSize: 18,
    lineHeight: 26,
  },
  welcomeButton: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: WHITE,
  },
  welcomeButtonWords: {
    color: OWN_COLOR,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  },
  welcomeLink: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  welcomeLinkWords: {
    color: WHITE,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
  },
  picture: {
    width: '100%',
    paddingHorizontal: 20,
  },
  times: {
    width: 278,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  time: {
    width: 86,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  chosenTime: {
    borderColor: design.primary,
    backgroundColor: design.primary,
  },
  timeWords: {
    color: design.foreground,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  takenWords: {
    color: design.mutedForeground,
    fontWeight: '400',
    opacity: 0.55,
    textDecorationLine: 'line-through',
  },
  chosenWords: {
    color: design.primaryForeground,
  },
  notice: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: design.panelShadow,
  },
  noticeWords: {
    flex: 1,
    minWidth: 0,
  },
  noticeHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  noticeTitle: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  noticeLine: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  signInIcon: {
    marginBottom: 4,
  },
})
