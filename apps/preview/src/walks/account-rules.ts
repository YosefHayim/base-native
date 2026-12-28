import type { QuestionAnswers } from 'touchmade/questions-screen'

import board from '@/copy/team-board.json'

import copy from './account.json'

export interface Account {
  name: string
  email: string
  password: string
}

export interface Friend {
  id: string
  name: string
  hasJoined: boolean
}

// 'unasked' is somebody who never said yes or no.
export type NotificationsAnswer = 'unasked' | 'allowed' | 'refused'

// Everything the app knows about one person.
export interface Member {
  account: Account
  // The example password may be shown beside the phone, a typed one never.
  hasOwnPassword: boolean
  hasSecondStep: boolean
  answers: QuestionAnswers
  notifications: NotificationsAnswer
  opensWithFace: boolean
  // Null while nobody has chosen yet.
  privacyIds: readonly string[] | null
  friends: readonly Friend[]
}

export type AccountStart =
  | 'welcome'
  | 'sign-up'
  | 'sign-in'
  | 'forgot-password'
  | 'email-code'
  | 'new-password'
  | 'two-factor'
  | 'questions'
  | 'notifications'
  | 'privacy'
  | 'invite'
  | 'unlock'

export const MOST_WRONG_TRIES = 3

interface Try {
  typed: string
  right: string
  // How many wrong ones came before this one.
  wrongCount: number
}

export type Verdict = 'right' | 'wrong' | 'too-many'

// After the third wrong try even the right answer is refused, so nobody can
// guess on and on.
export function judgeTry({ typed, right, wrongCount }: Try): Verdict {
  if (wrongCount >= MOST_WRONG_TRIES) {
    return 'too-many'
  }

  if (typed == right) {
    return 'right'
  }

  if (wrongCount + 1 == MOST_WRONG_TRIES) {
    return 'too-many'
  }

  return 'wrong'
}

// Every new email brings another code, and the one before stops working.
export function pickEmailCode(sentAgainCount: number) {
  const place = sentAgainCount % copy.emailCodes.length

  return copy.emailCodes[place] ?? ''
}

export function isSameEmail(typed: string, known: string) {
  return typed.trim().toLowerCase() == known.trim().toLowerCase()
}

export function readFirstName(name: string) {
  return name.trim().split(' ')[0] ?? name
}

// Somebody who has just signed up. Nothing is decided for them.
export function createNewMember(account: Account): Member {
  return {
    account,
    hasOwnPassword: true,
    hasSecondStep: false,
    answers: {},
    notifications: 'unasked',
    opensWithFace: true,
    privacyIds: null,
    friends: [],
  }
}

// Noa has used the app for a while: her team is there and all is set up.
const longTimeMember: Member = {
  account: copy.person,
  hasOwnPassword: false,
  hasSecondStep: true,
  answers: board.finishedAnswers,
  notifications: 'allowed',
  opensWithFace: true,
  privacyIds: ['crashes'],
  friends: copy.friends.map(function join(friend) {
    return { ...friend, hasJoined: true }
  }),
}

// Whom the phone belongs to when the walk starts at this screen.
export function pickFirstMember(startsAt: AccountStart): Member {
  switch (startsAt) {
    case 'two-factor':
    case 'questions':
      return { ...createNewMember(copy.person), hasOwnPassword: false }

    case 'notifications':
    case 'privacy':
    case 'invite':
      return {
        ...createNewMember(copy.person),
        hasOwnPassword: false,
        hasSecondStep: true,
        answers: board.finishedAnswers,
      }

    default:
      return longTimeMember
  }
}

export function readTeamName({ team }: QuestionAnswers) {
  if (typeof team == 'string' && team != '') {
    return team
  }

  return null
}

// What stands on the board of somebody with these answers.
export function listBoardRows({ use }: QuestionAnswers): readonly string[] {
  const { uses } = board.english

  for (const [id, { rows }] of Object.entries(uses)) {
    if (id == use) {
      return rows
    }
  }

  return uses.orders.rows
}

export function hasTeam({ friends }: Member) {
  return friends.some(function isHere({ hasJoined }) {
    return hasJoined
  })
}
