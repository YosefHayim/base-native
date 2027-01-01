import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { StyleSheet } from 'react-native'
import {
  DeleteAccountScreen,
  type LeavingReason,
} from 'touchmade/delete-account-screen'
import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { FeedbackScreen } from 'touchmade/feedback-screen'
import {
  FlyingPictureRoom,
  FlyingPictureScreen,
} from 'touchmade/flying-picture'
import { HelpScreen } from 'touchmade/help-screen'
import { InviteScreen } from 'touchmade/invite-screen'
import { LegalScreen } from 'touchmade/legal-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { NotificationsScreen } from 'touchmade/notifications-screen'
import { copyText } from 'touchmade/parts/copy-text'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { Toaster, toast } from 'touchmade/toast'

import help from '@/components/screens/help-screen/words.json'
import settingsCopy from '@/components/screens/settings-screen/words.json'
import { exampleApp, waitLikeANetwork } from '@/docs/example-apps/example-app'
import { noa } from '@/docs/example-apps/example-people'
import { checkExampleUserName } from '@/docs/example-apps/example-user-names'
import {
  exampleKinds,
  exampleNow,
} from '@/docs/example-apps/notifications-example'
import { ExamplePaywall } from '@/docs/example-apps/paywall-example'
import { ProfileExample } from '@/docs/example-apps/profile-example'

import { PhoneQuestion, type Question } from './account-question'
import { findFileProblem } from './file-rules'
import { localFiles } from './local-files'
import { fileProblemWords } from './messages-data'
import { PortraitScreen } from './portrait-screen'
import {
  type MovesLike,
  pickOwnMoves,
  pickPace,
  type ScreenMovement,
} from './screen-movements'
import { type ScreenMoves, ScreenStack, useScreenStack } from './screen-stack'
import copy from './settings.json'
import { changePlan, findFiringOf, startPlan } from './settings-rules'
import {
  drawPhoto,
  FiringScreen,
  MY_PICTURE,
  MySettings,
  NoticeScreen,
  PlanScreen,
  pickLegalText,
} from './settings-screens'
import {
  listFirstScreens,
  nameScreen,
  type SettingsStart,
  type SettingsWalkScreen,
  writeHint,
} from './settings-steps'
import { useSettings } from './use-settings'

type SettingsMoves = ScreenMoves<SettingsWalkScreen>

interface SettingsWalkProps {
  startsAt: SettingsStart
  insets: ScreenInsets
  // What helps on the screen in front, for the page around the phone.
  onHintChange: (hint: string) => void
  // Whether somebody has left the screen where the app started.
  onAwayChange: (isAway: boolean) => void
  onLightSignsChange: (hasLightSigns: boolean) => void
  // What was chosen under Appearance. Null follows the page.
  onThemeChange: (themeMode: ThemeMode | null) => void
  // The way this device moves its screens.
  movesLike?: MovesLike
  // For a back button outside the app, as in a browser. Null: nothing to leave.
  onBackChange?: (goBack: (() => void) | null) => void
}

const { toasts } = copy

function readTheme(appearance: string): ThemeMode | null {
  if (appearance == 'light' || appearance == 'dark') {
    return appearance
  }

  return null
}

// These ask for a decision, so they come up over the settings.
function pickMovement({ name }: SettingsWalkScreen): ScreenMovement {
  if (name == 'paywall' || name == 'portrait') {
    return 'cover'
  }

  if (name == 'feedback') {
    return 'sheet'
  }

  return 'push'
}

const ROOM_FOR_BUTTON = 72

// Notes stand above the button of these screens, never on it.
function hasButtonBelow({ name }: SettingsWalkScreen) {
  return (
    name == 'edit-profile' ||
    name == 'delete-account' ||
    name == 'feedback' ||
    name == 'invite'
  )
}

// The settings of an app, the profile, and everything they lead to.
export function SettingsWalk({
  startsAt,
  insets,
  onHintChange,
  onAwayChange,
  onLightSignsChange,
  onThemeChange,
  movesLike = pickOwnMoves(),
  onBackChange,
}: SettingsWalkProps) {
  const server = useSettings()
  const { member, switches, news } = server
  const [question, setQuestion] = useState<Question | null>(null)
  const photoCount = useRef(0)
  // Two phones can stand on one page, and each one shows its own notes.
  const toasterId = useId()

  const firstScreens = listFirstScreens(startsAt)
  const lastScreen = firstScreens.at(-1)
  let firstMovement: ScreenMovement = 'push'

  if (lastScreen != null) {
    firstMovement = pickMovement(lastScreen)
  }

  const stack = useScreenStack<SettingsWalkScreen>(firstScreens, {
    firstMovement,
  })
  const { topScreen } = stack

  const isAway = stack.isAtStart == false
  const canGoBack = stack.canGoBack && question == null
  const hasLightSigns = topScreen?.name == 'portrait'
  const themeMode = readTheme(switches.appearance)
  const hint = writeHint(topScreen, member.plan != null)
  let buttonRoom = 0

  if (topScreen != null && hasButtonBelow(topScreen)) {
    buttonRoom = ROOM_FOR_BUTTON
  }

  const tellAway = useEffectEvent(onAwayChange)
  const tellHint = useEffectEvent(onHintChange)
  const tellLightSigns = useEffectEvent(onLightSignsChange)
  const tellTheme = useEffectEvent(onThemeChange)
  const tellBack = useEffectEvent(function tellBack(
    isPossible: boolean,
    topScreenId: number | undefined,
  ) {
    if (isPossible == false) {
      onBackChange?.(null)
      return
    }

    onBackChange?.(function goBack() {
      stack.close(topScreenId)
    })
  })

  useLayoutEffect(
    function followHint() {
      tellHint(hint)
    },
    [hint],
  )

  useLayoutEffect(
    function followTheme() {
      tellTheme(themeMode)
    },
    [themeMode],
  )

  useEffect(
    function followAway() {
      tellAway(isAway)
    },
    [isAway],
  )

  useEffect(
    function followLightSigns() {
      tellLightSigns(hasLightSigns)
    },
    [hasLightSigns],
  )

  useEffect(
    function followBack() {
      tellBack(canGoBack, stack.topId)
    },
    [canGoBack, stack.topId],
  )

  async function copyLink(link: string, title: string) {
    const isCopied = await copyText(link)

    if (isCopied) {
      toast.success(title, { toasterId })
      return
    }

    toast.error(toasts.notCopied, { description: link, toasterId })
  }

  async function choosePhoto() {
    const [chosenFile] = await localFiles.choose('photo')

    if (chosenFile == null) {
      return
    }

    const problem = findFileProblem(chosenFile, 'photo')

    if (problem != null) {
      toast.error(fileProblemWords[problem], { toasterId })
      return
    }

    photoCount.current += 1

    const photo = await localFiles.open(
      chosenFile,
      `photo-${photoCount.current}`,
    )

    server.keepPhoto(photo)

    if (photo.kind != 'photo') {
      toast.error(fileProblemWords['not-a-photo'], { toasterId })
      return
    }

    const photoBefore = member.photo

    server.change({ photo })
    toast.success(toasts.photo, {
      toasterId,
      actionLabel: toasts.undo,
      onActionPress() {
        server.change({ photo: photoBefore })
      },
    })
  }

  // The store asks once more, and only its yes counts.
  function askTheStore(period: 'year' | 'month') {
    return new Promise<boolean>(function waitForAnswer(finish) {
      setQuestion({
        title: copy.store.title,
        line: copy.store[period],
        yes: copy.store.yes,
        no: copy.store.no,
        onAnswer(isYes) {
          setQuestion(null)
          finish(isYes)
        },
      })
    })
  }

  function showPaywall(moves: SettingsMoves) {
    return (
      <ExamplePaywall
        insets={insets}
        today={exampleNow}
        onClose={moves.goBack}
        onPrivacy={function openPrivacy() {
          moves.open({ name: 'legal', text: 'privacy' }, 'sheet')
        }}
        onSubscribe={async function subscribe(planId) {
          let period: 'year' | 'month' = 'year'

          if (planId == 'month') {
            period = 'month'
          }

          const isBought = await askTheStore(period)

          if (isBought == false) {
            return undefined
          }

          await waitLikeANetwork()
          server.change({ plan: startPlan(period, exampleNow) })
          moves.goBack()
          toast.success(toasts.plus, { toasterId })

          return undefined
        }}
        onTerms={function openTerms() {
          moves.open({ name: 'legal', text: 'terms' }, 'sheet')
        }}
      />
    )
  }

  function showPlan(moves: SettingsMoves) {
    const { plan } = member

    if (plan == null) {
      return null
    }

    return (
      <PlanScreen
        insets={insets}
        plan={plan}
        onBack={moves.goBack}
        onPeriodChange={function change(period) {
          server.change({ plan: changePlan(plan, period) })
        }}
        onStop={function stop() {
          moves.goBack()
          server.change({ plan: null })
          toast(toasts.plusOff, {
            toasterId,
            actionLabel: toasts.keepPlus,
            onActionPress() {
              server.change({ plan })
            },
          })
        }}
      />
    )
  }

  function showLegal(
    text: 'terms' | 'privacy',
    moves: SettingsMoves,
    screenInsets: ScreenInsets,
  ) {
    const canAgree = text == 'terms' && member.hasAgreed == false

    return (
      <LegalScreen
        {...pickLegalText(text)}
        insets={screenInsets}
        onAsk={function openHelp() {
          moves.open({ name: 'help' })
        }}
        onBack={moves.goBack}
        {...(canAgree && {
          async onAccept() {
            await waitLikeANetwork()
            server.change({ hasAgreed: true })
            moves.goBack()
            toast.success(toasts.terms, { toasterId })
          },
        })}
      />
    )
  }

  function showNotifications(moves: SettingsMoves) {
    return (
      <NotificationsScreen
        insets={insets}
        kinds={exampleKinds}
        notifications={news.notifications}
        now={exampleNow}
        onAnswer={news.answer}
        onBack={moves.goBack}
        onOpen={function open(notificationId) {
          const firingId = findFiringOf(notificationId)

          news.changeRead([notificationId], true)

          if (firingId != null) {
            moves.open({ name: 'firing', firingId })
            return
          }

          moves.open({ name: 'notice', notificationId })
        }}
        onReadChange={news.changeRead}
        onRemove={news.remove}
        onSettings={moves.goBack}
        onUndoRemove={news.bringBack}
      />
    )
  }

  function showDeleteAccount(moves: SettingsMoves) {
    const words = copy.reasons
    const reasons: LeavingReason[] = [
      {
        id: 'emails',
        label: words.emails,
        instead: {
          label: words.lessEmails,
          onPress() {
            switches.setIsSummaryOn(false)
            moves.goBack()
            toast.success(toasts.noEmails, { toasterId })
          },
        },
      },
      {
        id: 'private',
        label: words.private,
        instead: {
          label: words.seePrivacy,
          onPress() {
            moves.replace({ name: 'privacy' })
          },
        },
      },
      {
        id: 'missing',
        label: words.missing,
        instead: {
          label: words.tellTeam,
          onPress() {
            moves.open({ name: 'feedback', startsWith: '' }, 'sheet')
          },
        },
      },
      { id: 'unused', label: words.unused },
    ]

    return (
      <DeleteAccountScreen
        goneOn={new Date(copy.deletedOn)}
        insets={insets}
        locale="en-GB"
        losses={copy.losses}
        reasons={reasons}
        words={{ exportLine: copy.copyLine }}
        onBack={moves.goBack}
        onDelete={exampleApp.saysYes}
        onDone={function leave() {
          moves.startOver({ name: 'sign-in' })
        }}
        onExport={async function saveCopy() {
          const { profile, friends, privacyIds } = member
          const ownFacts = { profile, friends, privacyIds }

          try {
            await localFiles.saveText(
              copy.dataFile,
              JSON.stringify(ownFacts, null, 2),
            )
            toast.success(toasts.copy, { toasterId })
          } catch (error) {
            console.error({ error })
            toast.error(toasts.copyFailed, { toasterId })
          }
        }}
      />
    )
  }

  function showScreen(
    screen: SettingsWalkScreen,
    moves: SettingsMoves,
    screenInsets: ScreenInsets,
  ) {
    const { profile } = member

    switch (screen.name) {
      case 'settings':
        return (
          <MySettings
            insets={insets}
            server={server}
            onOpen={function openScreen(nextScreen) {
              moves.open(nextScreen, pickMovement(nextScreen))
            }}
            onSignOut={function signOut() {
              moves.startOver({ name: 'sign-in' })
            }}
          />
        )

      case 'profile':
        return (
          <ProfileExample
            flyingPictureId={MY_PICTURE}
            insets={insets}
            person={{
              name: profile.name,
              userName: `@${profile.userName}`,
              line: profile.about,
              person: noa,
            }}
            picture={drawPhoto(member)}
            onBack={moves.goBack}
            onEdit={function openEdit() {
              moves.open({ name: 'edit-profile' })
            }}
            onOpenFiring={function openFiring(firingId) {
              moves.open({ name: 'firing', firingId })
            }}
            onOpenPicture={function openPicture() {
              moves.open({ name: 'portrait' }, 'cover')
            }}
            onShare={function share() {
              copyLink(
                copy.profileLink.replace('{userName}', profile.userName),
                toasts.profileLink,
              )
            }}
          />
        )

      case 'portrait':
        return (
          <PortraitScreen
            insets={insets}
            person={{
              id: MY_PICTURE,
              name: profile.name,
              isGroup: false,
              face: noa,
            }}
            picture={drawPhoto(member)}
            onBack={moves.goBack}
          />
        )

      case 'edit-profile':
        return (
          <EditProfileScreen
            defaultProfile={profile}
            flyingPictureId={MY_PICTURE}
            insets={insets}
            person={noa}
            picture={drawPhoto(member)}
            onBack={moves.goBack}
            onCheckUserName={checkExampleUserName}
            onChoosePicture={choosePhoto}
            onSave={async function save(nextProfile) {
              await server.saveProfile(nextProfile)
              moves.goBack()
            }}
          />
        )

      case 'firing':
        return (
          <FiringScreen
            firingId={screen.firingId}
            hasPlus={member.plan != null}
            insets={insets}
            onBack={moves.goBack}
            onSeeCurve={function openPaywall() {
              moves.open({ name: 'paywall' }, 'cover')
            }}
          />
        )

      case 'notifications':
        return showNotifications(moves)

      case 'notice': {
        const notification = news.notifications.find(function isOpened({ id }) {
          return id == screen.notificationId
        })

        if (notification == null) {
          return null
        }

        return (
          <NoticeScreen
            insets={insets}
            notification={notification}
            onBack={moves.goBack}
          />
        )
      }

      case 'privacy':
        return (
          <PrivacyChoicesScreen
            insets={insets}
            purposes={copy.privacy.purposes}
            savedIds={member.privacyIds ?? undefined}
            onBack={moves.goBack}
            onDone={moves.goBack}
            onPolicy={function openPolicy() {
              moves.open({ name: 'legal', text: 'privacy' }, 'sheet')
            }}
            onSave={async function save(privacyIds) {
              await waitLikeANetwork()
              server.change({ privacyIds })
            }}
          />
        )

      case 'legal':
        return showLegal(screen.text, moves, screenInsets)

      case 'help':
        return (
          <HelpScreen
            insets={insets}
            questions={help.questions}
            onBack={moves.goBack}
            onContact={function writeToTeam({ search }) {
              let startsWith = ''

              if (search != '') {
                startsWith = copy.lookedFor.replace('{search}', search)
              }

              moves.open({ name: 'feedback', startsWith }, 'sheet')
            }}
          />
        )

      case 'feedback':
        return (
          <FeedbackScreen
            defaultMessage={screen.startsWith}
            insets={screenInsets}
            onClose={moves.goBack}
            onDone={moves.goBack}
            onReviewInStore={function openStore() {
              toast(toasts.review, { toasterId })
            }}
            onSend={exampleApp.saysYes}
          />
        )

      case 'invite':
        return (
          <InviteScreen
            code={copy.invitation.code}
            friends={member.friends}
            insets={insets}
            link={copy.invitation.link}
            person={{ name: profile.name, picture: drawPhoto(member) }}
            onBack={moves.goBack}
            onShare={async function share() {
              await copyLink(copy.invitation.link, toasts.inviteLink)
              server.waitForFriend()
            }}
          />
        )

      case 'password':
        return (
          <NewPasswordScreen
            autoFocus={false}
            insets={insets}
            onBack={moves.goBack}
            onDone={moves.goBack}
            onSave={async function save() {
              await waitLikeANetwork()
              server.change({ hasNewPassword: true })
            }}
          />
        )

      case 'paywall':
        return showPaywall(moves)

      case 'plan':
        return showPlan(moves)

      case 'delete-account':
        return showDeleteAccount(moves)

      case 'sign-in':
        return (
          <SignInScreen
            defaultEmail={settingsCopy.person.line}
            insets={insets}
            onSignIn={async function signIn() {
              await waitLikeANetwork()
              moves.startOver({ name: 'settings' })
            }}
          />
        )
    }
  }

  return (
    <FlyingPictureRoom
      milliseconds={pickPace(movesLike, 'push', false).milliseconds}
      style={styles.app}
    >
      <ScreenStack
        insets={insets}
        isCovered={question != null}
        movesLike={movesLike}
        nameScreen={nameScreen}
        showScreen={function showWithPictures(screen, moves, screenInsets) {
          return (
            <FlyingPictureScreen inFront={screen == topScreen}>
              {showScreen(screen, moves, screenInsets)}
            </FlyingPictureScreen>
          )
        }}
        stack={stack}
      />

      <Toaster
        bottomInset={insets.bottom + buttonRoom}
        position="bottom-center"
        toasterId={toasterId}
      />

      <PhoneQuestion question={question} />
    </FlyingPictureRoom>
  )
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
})
