import type { KitPiece, KitScreen } from 'touchmade/kit/kit-types'
import { AccordionPiece } from 'touchmade/kit/pieces/accordion'
import { ActionSheetPiece } from 'touchmade/kit/pieces/action-sheet'
import { ActivityFeedPiece } from 'touchmade/kit/pieces/activity-feed'
import { ActivityGaugePiece } from 'touchmade/kit/pieces/activity-gauge'
import { AlertPiece } from 'touchmade/kit/pieces/alert'
import { AvatarPiece } from 'touchmade/kit/pieces/avatar'
import { ButtonPiece } from 'touchmade/kit/pieces/button'
import { ButtonGroupPiece } from 'touchmade/kit/pieces/button-group'
import { CalendarPiece } from 'touchmade/kit/pieces/calendar'
import { CardPiece } from 'touchmade/kit/pieces/card'
import { ChartPiece } from 'touchmade/kit/pieces/chart'
import { ChatInputPiece } from 'touchmade/kit/pieces/chat-input'
import { CheckboxPiece } from 'touchmade/kit/pieces/checkbox'
import { ChipGroupPiece } from 'touchmade/kit/pieces/chip-group'
import { ConfirmSliderPiece } from 'touchmade/kit/pieces/confirm-slider'
import { CopyButtonPiece } from 'touchmade/kit/pieces/copy-button'
import { CountdownPiece } from 'touchmade/kit/pieces/countdown'
import { CouponFieldPiece } from 'touchmade/kit/pieces/coupon-field'
import { CreditCardPiece } from 'touchmade/kit/pieces/credit-card'
import { DetailListPiece } from 'touchmade/kit/pieces/detail-list'
import { DialPiece } from 'touchmade/kit/pieces/dial'
import { DialogPiece } from 'touchmade/kit/pieces/dialog'
import { ItemPiece } from 'touchmade/kit/pieces/item'
import { JourneyLinePiece } from 'touchmade/kit/pieces/journey-line'
import { LeaderboardPiece } from 'touchmade/kit/pieces/leaderboard'
import { MetricPiece } from 'touchmade/kit/pieces/metric'
import { MoneyFieldPiece } from 'touchmade/kit/pieces/money-field'
import { MoodSliderPiece } from 'touchmade/kit/pieces/mood-slider'
import { NotificationStackPiece } from 'touchmade/kit/pieces/notification-stack'
import { OrderSummaryPiece } from 'touchmade/kit/pieces/order-summary'
import { PasswordFieldPiece } from 'touchmade/kit/pieces/password-field'
import { PhoneFieldPiece } from 'touchmade/kit/pieces/phone-field'
import { PieChartPiece } from 'touchmade/kit/pieces/pie-chart'
import { PollPiece } from 'touchmade/kit/pieces/poll'
import { PriceRangePiece } from 'touchmade/kit/pieces/price-range'
import { RadioGroupPiece } from 'touchmade/kit/pieces/radio-group'
import { ReviewSummaryPiece } from 'touchmade/kit/pieces/review-summary'
import { SavingsJarPiece } from 'touchmade/kit/pieces/savings-jar'
import { ScratchCardPiece } from 'touchmade/kit/pieces/scratch-card'
import { SearchBarPiece } from 'touchmade/kit/pieces/search-bar'
import { SelectPiece } from 'touchmade/kit/pieces/select'
import { SliderPiece } from 'touchmade/kit/pieces/slider'
import { SocialButtonPiece } from 'touchmade/kit/pieces/social-button'
import { SplitButtonPiece } from 'touchmade/kit/pieces/split-button'
import { StepperPiece } from 'touchmade/kit/pieces/stepper'
import { StreakMapPiece } from 'touchmade/kit/pieces/streak-map'
import { SwitchPiece } from 'touchmade/kit/pieces/switch'
import { TextFieldPiece } from 'touchmade/kit/pieces/text-field'
import { TextareaPiece } from 'touchmade/kit/pieces/textarea'
import { TimeSlotsPiece } from 'touchmade/kit/pieces/time-slots'
import { TimelinePiece } from 'touchmade/kit/pieces/timeline'
import { ToggleGroupPiece } from 'touchmade/kit/pieces/toggle-group'
import { WeekStripPiece } from 'touchmade/kit/pieces/week-strip'
import { CartPage } from 'touchmade/kit/screens/cart-screen'
import { CheckoutPage } from 'touchmade/kit/screens/checkout-screen'
import { ConversationPage } from 'touchmade/kit/screens/conversation-screen'
import { DashboardPage } from 'touchmade/kit/screens/dashboard-screen'
import { DeleteAccountPage } from 'touchmade/kit/screens/delete-account-screen'
import { EditProfilePage } from 'touchmade/kit/screens/edit-profile-screen'
import { EmailCodePage } from 'touchmade/kit/screens/email-code-screen'
import { FeedbackPage } from 'touchmade/kit/screens/feedback-screen'
import { ForgotPasswordPage } from 'touchmade/kit/screens/forgot-password-screen'
import { HelpPage } from 'touchmade/kit/screens/help-screen'
import { InboxPage } from 'touchmade/kit/screens/inbox-screen'
import { InvitePage } from 'touchmade/kit/screens/invite-screen'
import { LegalPage } from 'touchmade/kit/screens/legal-screen'
import { NotificationsPage } from 'touchmade/kit/screens/notifications-screen'
import { OrderTrackingPage } from 'touchmade/kit/screens/order-tracking-screen'
import { PaywallPage } from 'touchmade/kit/screens/paywall-screen'
import { ProfilePage } from 'touchmade/kit/screens/profile-screen'
import { QuestionsPage } from 'touchmade/kit/screens/questions-screen'
import { SearchPage } from 'touchmade/kit/screens/search-screen'
import { SettingsPage } from 'touchmade/kit/screens/settings-screen'
import { SignInPage } from 'touchmade/kit/screens/sign-in-screen'
import { SignUpPage } from 'touchmade/kit/screens/sign-up-screen'
import { SuccessPage } from 'touchmade/kit/screens/success-screen'
import { WelcomePage } from 'touchmade/kit/screens/welcome-screen'

// Everything that can be picked. A script of its own, loaded with the phone.
export const pieces: KitPiece[] = [
  { name: 'metric', Piece: MetricPiece },
  { name: 'chart', Piece: ChartPiece },
  { name: 'pie-chart', Piece: PieChartPiece },
  { name: 'credit-card', Piece: CreditCardPiece },
  { name: 'savings-jar', Piece: SavingsJarPiece },
  { name: 'activity-gauge', Piece: ActivityGaugePiece },
  { name: 'streak-map', Piece: StreakMapPiece },
  { name: 'countdown', Piece: CountdownPiece },
  { name: 'calendar', Piece: CalendarPiece },
  { name: 'avatar', Piece: AvatarPiece },
  { name: 'notification-stack', Piece: NotificationStackPiece },
  { name: 'switch', Piece: SwitchPiece },
  { name: 'toggle-group', Piece: ToggleGroupPiece },
  { name: 'slider', Piece: SliderPiece },
  { name: 'mood-slider', Piece: MoodSliderPiece },
  { name: 'dial', Piece: DialPiece },
  { name: 'stepper', Piece: StepperPiece },
  { name: 'checkbox', Piece: CheckboxPiece },
  { name: 'radio-group', Piece: RadioGroupPiece },
  { name: 'price-range', Piece: PriceRangePiece },
  { name: 'chip-group', Piece: ChipGroupPiece },
  { name: 'select', Piece: SelectPiece },
  { name: 'week-strip', Piece: WeekStripPiece },
  { name: 'time-slots', Piece: TimeSlotsPiece },
  { name: 'text-field', Piece: TextFieldPiece },
  { name: 'search-bar', Piece: SearchBarPiece },
  { name: 'textarea', Piece: TextareaPiece },
  { name: 'password-field', Piece: PasswordFieldPiece },
  { name: 'phone-field', Piece: PhoneFieldPiece },
  { name: 'money-field', Piece: MoneyFieldPiece },
  { name: 'coupon-field', Piece: CouponFieldPiece },
  { name: 'chat-input', Piece: ChatInputPiece },
  { name: 'card', Piece: CardPiece },
  { name: 'item', Piece: ItemPiece },
  { name: 'detail-list', Piece: DetailListPiece },
  { name: 'order-summary', Piece: OrderSummaryPiece },
  { name: 'review-summary', Piece: ReviewSummaryPiece },
  { name: 'journey-line', Piece: JourneyLinePiece },
  { name: 'timeline', Piece: TimelinePiece },
  { name: 'accordion', Piece: AccordionPiece },
  { name: 'leaderboard', Piece: LeaderboardPiece },
  { name: 'poll', Piece: PollPiece },
  { name: 'activity-feed', Piece: ActivityFeedPiece },
  { name: 'alert', Piece: AlertPiece },
  { name: 'button', Piece: ButtonPiece },
  { name: 'button-group', Piece: ButtonGroupPiece },
  { name: 'split-button', Piece: SplitButtonPiece },
  { name: 'confirm-slider', Piece: ConfirmSliderPiece },
  { name: 'copy-button', Piece: CopyButtonPiece },
  { name: 'social-button', Piece: SocialButtonPiece },
  { name: 'dialog', Piece: DialogPiece },
  { name: 'action-sheet', Piece: ActionSheetPiece },
  { name: 'scratch-card', Piece: ScratchCardPiece },
]

export const screens: KitScreen[] = [
  { name: 'welcome-screen', title: 'Welcome', Screen: WelcomePage },
  { name: 'sign-in-screen', title: 'Sign in', Screen: SignInPage },
  { name: 'sign-up-screen', title: 'Sign up', Screen: SignUpPage },
  {
    name: 'forgot-password-screen',
    title: 'Forgot password',
    Screen: ForgotPasswordPage,
  },
  { name: 'email-code-screen', title: 'Email code', Screen: EmailCodePage },
  { name: 'questions-screen', title: 'First questions', Screen: QuestionsPage },
  { name: 'dashboard-screen', title: 'Dashboard', Screen: DashboardPage },
  {
    name: 'notifications-screen',
    title: 'Notifications',
    Screen: NotificationsPage,
  },
  { name: 'profile-screen', title: 'Profile', Screen: ProfilePage },
  {
    name: 'edit-profile-screen',
    title: 'Edit profile',
    Screen: EditProfilePage,
  },
  { name: 'settings-screen', title: 'Settings', Screen: SettingsPage },
  { name: 'help-screen', title: 'Help', Screen: HelpPage },
  { name: 'feedback-screen', title: 'Feedback', Screen: FeedbackPage },
  { name: 'invite-screen', title: 'Invite', Screen: InvitePage },
  { name: 'legal-screen', title: 'Privacy', Screen: LegalPage },
  {
    name: 'delete-account-screen',
    title: 'Delete account',
    Screen: DeleteAccountPage,
  },
  { name: 'search-screen', title: 'Search', Screen: SearchPage },
  { name: 'cart-screen', title: 'Cart', Screen: CartPage },
  { name: 'checkout-screen', title: 'Checkout', Screen: CheckoutPage },
  {
    name: 'order-tracking-screen',
    title: 'Order tracking',
    Screen: OrderTrackingPage,
  },
  { name: 'paywall-screen', title: 'Paywall', Screen: PaywallPage },
  { name: 'success-screen', title: 'Success', Screen: SuccessPage },
  { name: 'inbox-screen', title: 'Inbox', Screen: InboxPage },
  {
    name: 'conversation-screen',
    title: 'Conversation',
    Screen: ConversationPage,
  },
]
