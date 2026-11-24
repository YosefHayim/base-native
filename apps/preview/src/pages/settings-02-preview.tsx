import {
  SettingsScreen,
  type SettingsPageKind,
} from 'base-native/settings-02'

import copy from '@/copy/settings-02.json'

interface SettingsPageCopy {
  pageNote: string
  pageTitle: string
}

const noSublinks: readonly string[] = []

const settingsLinks = [
  { name: copy.settingsLink, sublinks: noSublinks },
  { name: copy.deskLink, sublinks: noSublinks },
  { name: copy.peopleLink, sublinks: noSublinks },
]

const profileCopy = {
  pageTitle: copy.profileTitle,
  pageNote: copy.profileNote,
}

const companyCopy = {
  pageTitle: copy.companyTitle,
  pageNote: copy.companyNote,
}

const passwordCopy = {
  pageTitle: copy.passwordTitle,
  pageNote: copy.passwordNote,
}

const appearanceCopy = {
  pageTitle: copy.appearanceTitle,
  pageNote: copy.appearanceNote,
}

const teamCopy = {
  pageTitle: copy.teamTitle,
  pageNote: copy.teamNote,
}

const membersCopy = {
  pageTitle: copy.membersTitle,
  pageNote: copy.membersNote,
}

const billingCopy = {
  pageTitle: copy.billingTitle,
  pageNote: copy.billingNote,
}

const noticesCopy = {
  pageTitle: copy.noticesTitle,
  pageNote: copy.noticesNote,
}

const connectionsCopy = {
  pageTitle: copy.integrationsTitle,
  pageNote: copy.integrationsNote,
}

function readPageCopy(page: SettingsPageKind): SettingsPageCopy {
  switch (page) {
    case 'profile':
      return profileCopy

    case 'profileTwo':
      return profileCopy

    case 'profileThree':
      return profileCopy

    case 'company':
      return companyCopy

    case 'password':
      return passwordCopy

    case 'appearance':
      return appearanceCopy

    case 'team':
      return teamCopy

    case 'teamTwo':
      return teamCopy

    case 'teamThree':
      return teamCopy

    case 'members':
      return membersCopy

    case 'billing':
      return billingCopy

    case 'billingTwo':
      return billingCopy

    case 'billingThree':
      return billingCopy

    case 'billingFour':
      return billingCopy

    case 'billingFive':
      return billingCopy

    case 'billingSix':
      return billingCopy

    case 'notifications':
      return noticesCopy

    case 'notificationsTwo':
      return noticesCopy

    case 'notificationsThree':
      return noticesCopy

    case 'integrations':
      return connectionsCopy

    case 'integrationsTwo':
      return connectionsCopy
  }
}

export function readSettingsScreenProps(page: SettingsPageKind) {
  const pageCopy = readPageCopy(page)

  return {
    page,
    pageTitle: pageCopy.pageTitle,
    pageNote: pageCopy.pageNote,
    closeMenuLabel: copy.closeMenu,
    companyLabel: copy.companyLabel,
    companyPlaceholder: copy.companyPlaceholder,
    companyText: copy.companyText,
    connections: copy.connections,
    currentCaption: copy.currentCaption,
    currentPasswordLabel: copy.currentPasswordLabel,
    currentPasswordPlaceholder: copy.currentPasswordPlaceholder,
    darkChoice: copy.darkChoice,
    emailLabel: copy.emailLabel,
    emailPlaceholder: copy.emailPlaceholder,
    emailText: copy.emailText,
    lightChoice: copy.lightChoice,
    links: settingsLinks,
    memberHeading: copy.memberHeading,
    members: copy.members,
    menuLabel: copy.menuLabel,
    nameLabel: copy.nameLabel,
    namePlaceholder: copy.namePlaceholder,
    nameText: copy.nameText,
    nextPasswordLabel: copy.nextPasswordLabel,
    nextPasswordPlaceholder: copy.nextPasswordPlaceholder,
    notices: copy.notices,
    planName: copy.planName,
    planPrice: copy.planPrice,
    primaryAction: copy.primaryAction,
    productName: copy.productName,
    roleHeading: copy.roleHeading,
    saveLabel: copy.saveLabel,
    savedLine: copy.savedLine,
    secondaryAction: copy.secondaryAction,
  }
}

export function Settings02Preview() {
  const settingsProps = readSettingsScreenProps('profile')

  return <SettingsScreen {...settingsProps} />
}
