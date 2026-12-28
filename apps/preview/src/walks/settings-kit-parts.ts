import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from 'touchmade/attachment'
import { Chart } from 'touchmade/chart'
import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { FeedbackScreen } from 'touchmade/feedback-screen'
import { FileIcon } from 'touchmade/file-icon'
import { HelpScreen } from 'touchmade/help-screen'
import { ImageViewer } from 'touchmade/image-viewer'
import { InviteScreen } from 'touchmade/invite-screen'
import { LegalScreen } from 'touchmade/legal-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { NotificationsScreen } from 'touchmade/notifications-screen'
import { PaywallScreen } from 'touchmade/paywall-screen'
import { PhotoGrid } from 'touchmade/photo-grid'
import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { SettingsScreen } from 'touchmade/settings-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { StreakMap } from 'touchmade/streak-map'
import { Toaster, toast } from 'touchmade/toast'
import { VoiceNote } from 'touchmade/voice-note'

// What this app is made of: see otherKitParts of a playground.
export const settingsKitParts: readonly unknown[] = [
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Chart,
  DeleteAccountScreen,
  EditProfileScreen,
  FeedbackScreen,
  FileIcon,
  HelpScreen,
  ImageViewer,
  InviteScreen,
  LegalScreen,
  NewPasswordScreen,
  NotificationsScreen,
  PaywallScreen,
  PhotoGrid,
  PrivacyChoicesScreen,
  ProfileScreen,
  ScreenRow,
  ScreenRowGroup,
  SettingsScreen,
  SignInScreen,
  StreakMap,
  Toaster,
  VoiceNote,
  toast,
]
