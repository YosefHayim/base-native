import type { ReactNode } from 'react'
import { CartScreen } from 'touchmade/cart-screen'
import { CheckEmailScreen } from 'touchmade/check-email-screen'
import { CheckoutScreen } from 'touchmade/checkout-screen'
import { ConversationScreen } from 'touchmade/conversation-screen'
import { DashboardScreen } from 'touchmade/dashboard-screen'
import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import { FeedbackScreen } from 'touchmade/feedback-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { HelpScreen } from 'touchmade/help-screen'
import {
  IdentityCheckScreen,
  type IdentityReview,
} from 'touchmade/identity-check-screen'
import { InboxScreen } from 'touchmade/inbox-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ProblemScreen } from 'touchmade/problem-screen'
import { SearchScreen } from 'touchmade/search-screen'
import { type SettingsGroup, SettingsScreen } from 'touchmade/settings-screen'
import { SuccessScreen } from 'touchmade/success-screen'
import { UnlockScreen } from 'touchmade/unlock-screen'
import checkEmailCopy from '@/components/screens/check-email-screen/words.json'
import dashboardCopy from '@/components/screens/dashboard-screen/words.json'
import deleteCopy from '@/components/screens/delete-account-screen/words.json'
import feedbackCopy from '@/components/screens/feedback-screen/words.json'
import helpCopy from '@/components/screens/help-screen/words.json'
import identityCopy from '@/components/screens/identity-check-screen/words.json'
import passwordCopy from '@/components/screens/new-password-screen/words.json'
import problemCopy from '@/components/screens/problem-screen/words.json'
import successCopy from '@/components/screens/success-screen/words.json'
import unlockCopy from '@/components/screens/unlock-screen/words.json'
import shop from '@/copy/buying-flow.json'
import { noa } from '@/docs/example-apps/conversation-example'
import { exampleConversations } from '@/docs/example-apps/inbox-example'

export interface ScreenMomentCase {
  name: string
  // The words that stand in the middle.
  title: string
  screen: ReactNode
  // What a person does before the moment comes.
  typed?: string
  pressed?: string
  held?: string
}

const SEARCH_WITHOUT_RESULTS = 'parking'

function doNothing() {}

async function answerWell() {}

function showNoCamera() {
  return null
}

async function findNothing() {
  return { groups: [] }
}

async function loseConnection(): Promise<never> {
  throw new Error('No connection')
}

function listProblemMoments(insets: ScreenInsets): ScreenMomentCase[] {
  const backAt = new Date(Date.now() + 40 * 60 * 1000)

  return [
    {
      name: 'problem-offline',
      title: "You're offline",
      screen: (
        <ProblemScreen
          insets={insets}
          kind="offline"
          onGoBack={doNothing}
          onRetry={loseConnection}
        />
      ),
    },
    {
      name: 'problem-back-online',
      title: "You're back online",
      pressed: 'Try again',
      screen: (
        <ProblemScreen
          insets={insets}
          kind="offline"
          onDone={doNothing}
          onRetry={doNothing}
        />
      ),
    },
    {
      name: 'problem-update',
      title: 'Time for an update',
      screen: (
        <ProblemScreen insets={insets} kind="update" onUpdate={doNothing} />
      ),
    },
    {
      name: 'problem-maintenance',
      title: "We're working on the app",
      screen: (
        <ProblemScreen
          backAt={backAt}
          insets={insets}
          kind="maintenance"
          onRetry={doNothing}
        />
      ),
    },
    {
      name: 'problem-not-found',
      title: "This isn't here anymore",
      screen: (
        <ProblemScreen insets={insets} kind="not-found" onGoBack={doNothing} />
      ),
    },
    {
      name: 'problem-broken',
      title: 'Something broke',
      screen: (
        <ProblemScreen
          insets={insets}
          kind="broken"
          reference={problemCopy.reference}
          onGoBack={doNothing}
          onReport={doNothing}
          onRetry={doNothing}
        />
      ),
    },
  ]
}

function listOrderMoments(insets: ScreenInsets): ScreenMomentCase[] {
  return [
    {
      name: 'success-facts',
      title: successCopy.booked.title,
      screen: (
        <SuccessScreen
          {...successCopy.booked}
          insets={insets}
          words={{ more: successCopy.booked.more }}
          onDone={doNothing}
          onMore={doNothing}
        />
      ),
    },
    {
      name: 'success-news',
      title: successCopy.sent.title,
      screen: (
        <SuccessScreen
          {...successCopy.sent}
          insets={insets}
          onDone={doNothing}
        />
      ),
    },
    {
      name: 'cart-empty',
      title: 'Nothing in here yet',
      screen: (
        <CartScreen
          currency="EUR"
          defaultItems={[]}
          insets={insets}
          onBack={doNothing}
          onCheckout={doNothing}
          onShop={doNothing}
        />
      ),
    },
    {
      name: 'cart-failed',
      title: "Your cart didn't load",
      screen: (
        <CartScreen
          currency="EUR"
          defaultItems={[]}
          insets={insets}
          status="failed"
          onBack={doNothing}
          onCheckout={doNothing}
          onRetry={doNothing}
        />
      ),
    },
    {
      name: 'checkout-failed',
      title: "Your order didn't load",
      screen: (
        <CheckoutScreen
          address={null}
          amounts={{ lines: [], delivery: 0 }}
          currency="EUR"
          delivery={null}
          insets={insets}
          orderId={shop.orderId}
          payment={null}
          status="failed"
          onAddress={doNothing}
          onBack={doNothing}
          onCheckPayment={loseConnection}
          onDelivery={doNothing}
          onDone={doNothing}
          onPay={loseConnection}
          onPayment={doNothing}
          onRetry={doNothing}
        />
      ),
    },
    {
      name: 'order-tracking-failed',
      title: "We can't show your parcel right now",
      screen: (
        <OrderTrackingScreen
          arrival={shop.lateArrival}
          currentStopId="van"
          insets={insets}
          orderNumber={shop.orderId}
          status="failed"
          stops={shop.stops}
          onBack={doNothing}
          onRetry={doNothing}
        />
      ),
    },
  ]
}

function listMessageMoments(insets: ScreenInsets): ScreenMomentCase[] {
  return [
    {
      name: 'inbox-empty',
      title: 'No messages yet',
      screen: (
        <InboxScreen
          conversations={[]}
          insets={insets}
          onCompose={doNothing}
          onOpen={doNothing}
        />
      ),
    },
    {
      name: 'inbox-failed',
      title: "Your messages didn't load",
      screen: (
        <InboxScreen
          conversations={[]}
          insets={insets}
          status="failed"
          onOpen={doNothing}
          onRetry={doNothing}
        />
      ),
    },
    {
      name: 'inbox-nothing-found',
      title: SEARCH_WITHOUT_RESULTS,
      screen: (
        <InboxScreen
          conversations={exampleConversations}
          defaultSearch={SEARCH_WITHOUT_RESULTS}
          insets={insets}
          onOpen={doNothing}
        />
      ),
    },
    {
      name: 'conversation-empty',
      title: `Say hello to ${noa.name}`,
      screen: (
        <ConversationScreen
          conversationId="noa"
          insets={insets}
          messages={[]}
          person={noa}
          onBack={doNothing}
          onSend={doNothing}
        />
      ),
    },
    {
      name: 'conversation-failed',
      title: "This conversation didn't load",
      screen: (
        <ConversationScreen
          conversationId="noa"
          insets={insets}
          messages={[]}
          person={noa}
          status="failed"
          onBack={doNothing}
          onRetry={doNothing}
          onSend={doNothing}
        />
      ),
    },
  ]
}

// The search in the settings comes with the ninth row.
const settingsWithSearch: SettingsGroup[] = [
  {
    id: 'questions',
    title: 'Questions',
    rows: Array.from({ length: 9 }, function makeRow(_empty, place) {
      return {
        id: `row-${place}`,
        kind: 'link' as const,
        title: `Question ${place + 1}`,
        onPress: doNothing,
      }
    }),
  },
]

function listSearchMoments(insets: ScreenInsets): ScreenMomentCase[] {
  return [
    {
      name: 'search-start',
      title: 'What are you looking for?',
      screen: (
        <SearchScreen
          insets={insets}
          onBack={doNothing}
          onOpen={doNothing}
          onSearch={findNothing}
        />
      ),
    },
    {
      name: 'search-offline',
      title: "You're offline",
      screen: (
        <SearchScreen
          defaultSearch={SEARCH_WITHOUT_RESULTS}
          insets={insets}
          offline
          onBack={doNothing}
          onOpen={doNothing}
          onSearch={findNothing}
        />
      ),
    },
    {
      name: 'search-failed',
      title: "The search didn't work",
      screen: (
        <SearchScreen
          defaultSearch={SEARCH_WITHOUT_RESULTS}
          insets={insets}
          onBack={doNothing}
          onOpen={doNothing}
          onSearch={loseConnection}
        />
      ),
    },
    {
      name: 'search-nothing-found',
      title: SEARCH_WITHOUT_RESULTS,
      screen: (
        <SearchScreen
          defaultSearch={SEARCH_WITHOUT_RESULTS}
          insets={insets}
          onAsk={doNothing}
          onBack={doNothing}
          onOpen={doNothing}
          onSearch={findNothing}
        />
      ),
    },
    {
      name: 'help-nothing-found',
      title: SEARCH_WITHOUT_RESULTS,
      typed: SEARCH_WITHOUT_RESULTS,
      screen: (
        <HelpScreen
          insets={insets}
          questions={helpCopy.questions}
          onBack={doNothing}
          onContact={doNothing}
        />
      ),
    },
    {
      name: 'settings-nothing-found',
      title: SEARCH_WITHOUT_RESULTS,
      typed: SEARCH_WITHOUT_RESULTS,
      screen: (
        <SettingsScreen
          groups={settingsWithSearch}
          insets={insets}
          onBack={doNothing}
        />
      ),
    },
    {
      name: 'dashboard-empty',
      title: 'Nothing here yet',
      screen: (
        <DashboardScreen
          greeting={dashboardCopy.greeting}
          insets={insets}
          parts={[]}
          onStart={doNothing}
        />
      ),
    },
  ]
}

function listAccountMoments(insets: ScreenInsets): ScreenMomentCase[] {
  return [
    {
      name: 'check-email',
      title: 'Check your email',
      screen: (
        <CheckEmailScreen
          email={checkEmailCopy.email}
          insets={insets}
          mail={checkEmailCopy.mail}
          onBack={doNothing}
          onChangeEmail={doNothing}
          onOpenMail={doNothing}
          onResend={answerWell}
        />
      ),
    },
    {
      name: 'check-email-bare',
      title: 'Check your email',
      screen: (
        <CheckEmailScreen
          email={checkEmailCopy.email}
          insets={insets}
          onBack={doNothing}
          onResend={answerWell}
        />
      ),
    },
    {
      name: 'forgot-password-sent',
      title: 'Check your email',
      typed: checkEmailCopy.email,
      pressed: 'Send the link',
      screen: (
        <ForgotPasswordScreen
          insets={insets}
          onBack={doNothing}
          onSend={answerWell}
        />
      ),
    },
    {
      name: 'new-password-saved',
      title: passwordCopy.savedTitle,
      typed: passwordCopy.password,
      pressed: 'Save password',
      screen: (
        <NewPasswordScreen
          insets={insets}
          onDone={doNothing}
          onSave={answerWell}
        />
      ),
    },
    {
      name: 'feedback-sent',
      title: 'Thank you, we got it',
      typed: feedbackCopy.message,
      pressed: 'Send to the team',
      screen: (
        <FeedbackScreen
          insets={insets}
          onClose={doNothing}
          onDone={doNothing}
          onSend={answerWell}
        />
      ),
    },
    {
      name: 'account-deleted',
      title: 'Your account is deleted',
      held: 'Hold to delete',
      screen: (
        <DeleteAccountScreen
          goneOn={new Date(deleteCopy.goneOn)}
          insets={insets}
          locale="en-GB"
          losses={deleteCopy.losses}
          onBack={doNothing}
          onDelete={answerWell}
          onDone={doNothing}
        />
      ),
    },
    {
      name: 'unlock-face',
      title: unlockCopy.person,
      screen: (
        <UnlockScreen
          asksAtOnce={false}
          insets={insets}
          kind="face"
          person={{ name: unlockCopy.person }}
          onNotMe={doNothing}
          onUnlock={answerWell}
          onUsePassword={doNothing}
        />
      ),
    },
    {
      name: 'unlock-pin',
      title: unlockCopy.person,
      screen: (
        <UnlockScreen
          insets={insets}
          kind="pin"
          person={{ name: unlockCopy.person }}
          onNotMe={doNothing}
          onUnlock={answerWell}
          onUsePassword={doNothing}
        />
      ),
    },
  ]
}

const identityReviews: Record<string, IdentityReview> = {
  waiting: { status: 'waiting', line: identityCopy.answers.waiting },
  accepted: { status: 'accepted', line: identityCopy.answers.accepted },
  refused: {
    status: 'rejected',
    id: 'refused',
    line: identityCopy.answers.refused,
    problems: [],
  },
}

const identityTitles: Record<string, string> = {
  waiting: 'Your pictures are being checked',
  accepted: 'It’s you',
  refused: 'We couldn’t check who you are',
}

function listIdentityMoments(insets: ScreenInsets): ScreenMomentCase[] {
  return Object.entries(identityReviews).map(function showReview([
    name,
    review,
  ]) {
    return {
      name: `identity-${name}`,
      title: identityTitles[name] ?? '',
      screen: (
        <IdentityCheckScreen
          camera={showNoCamera}
          documents={[
            { id: 'licence', kind: 'card', ...identityCopy.documents.licence },
          ]}
          insets={insets}
          pictureUse={identityCopy.pictureUse}
          reason={identityCopy.reason}
          review={review}
          onBack={doNothing}
          onDone={doNothing}
          onHelp={doNothing}
          onPicturesUnneeded={doNothing}
          onSend={answerWell}
          onTakePicture={loseConnection}
        />
      ),
    }
  })
}

// Every empty, offline, failed and finished moment of the app screens.
export function listMomentsOfScreens(insets: ScreenInsets): ScreenMomentCase[] {
  return [
    ...listProblemMoments(insets),
    ...listOrderMoments(insets),
    ...listMessageMoments(insets),
    ...listSearchMoments(insets),
    ...listAccountMoments(insets),
    ...listIdentityMoments(insets),
  ]
}
