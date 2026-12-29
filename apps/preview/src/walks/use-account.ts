import { useEffect, useRef, useState } from 'react'

import { waitLikeANetwork } from '@/docs/example-apps/example-app'

import copy from './account.json'
import {
  type Account,
  type AccountStart,
  createNewMember,
  isSameEmail,
  judgeTry,
  type Member,
  MOST_WRONG_TRIES,
  pickEmailCode,
  pickFirstMember,
} from './account-rules'

const FRIEND_COMES_AFTER = [1400, 3600]

// Stands in for the server and keeps everything while the walk is open. What a
// visitor types stays in here and is forgotten with the page.
export function useAccount(startsAt: AccountStart) {
  const [member, setMember] = useState(function pickFirst() {
    return pickFirstMember(startsAt)
  })
  // Waits for the code from the email, so nobody is signed up without it.
  const [newAccount, setNewAccount] = useState<Account>(copy.person)
  const [sentAgainCount, setSentAgainCount] = useState(0)
  const [wrongCodeCount, setWrongCodeCount] = useState(0)
  const [wrongPasswordCount, setWrongPasswordCount] = useState(0)
  const [wrongPinCount, setWrongPinCount] = useState(0)
  const arrivals = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(function stopArrivals() {
    const startedArrivals = arrivals.current

    return function stopAll() {
      for (const arrival of startedArrivals) {
        clearTimeout(arrival)
      }
    }
  }, [])

  function change(changes: Partial<Member>) {
    setMember(function changeSome(current) {
      return { ...current, ...changes }
    })
  }

  function letFriendCome(friendId: string) {
    setMember(function joinOne(current) {
      const friends = current.friends.map(function joinIfInvited(friend) {
        if (friend.id == friendId) {
          return { ...friend, hasJoined: true }
        }

        return friend
      })

      return { ...current, friends }
    })
  }

  return {
    member,
    change,
    emailCode: pickEmailCode(sentAgainCount),
    isCodeClosed: wrongCodeCount >= MOST_WRONG_TRIES,
    isPasswordClosed: wrongPasswordCount >= MOST_WRONG_TRIES,
    isPinClosed: wrongPinCount >= MOST_WRONG_TRIES,

    async signUp(typedAccount: Account) {
      await waitLikeANetwork()
      setNewAccount(typedAccount)
      setWrongCodeCount(0)
    },

    // Never says whether the email has an account.
    async signIn(typed: { email: string; password: string }) {
      await waitLikeANetwork()

      const { email, password } = member.account
      let typedPassword = typed.password

      if (isSameEmail(typed.email, email) == false) {
        typedPassword = ''
      }

      const verdict = judgeTry({
        typed: typedPassword,
        right: password,
        wrongCount: wrongPasswordCount,
      })

      if (verdict == 'right') {
        setWrongPasswordCount(0)
        setWrongPinCount(0)
        return undefined
      }

      setWrongPasswordCount(wrongPasswordCount + 1)

      if (verdict == 'too-many') {
        return { field: 'password', message: copy.messages.tooManyPasswords }
      }

      return { field: 'password', message: copy.messages.wrongPassword }
    },

    async sendCode() {
      await waitLikeANetwork()
      setSentAgainCount(sentAgainCount + 1)
      setWrongCodeCount(0)
    },

    async checkEmailCode(typedCode: string) {
      await waitLikeANetwork()

      const verdict = judgeTry({
        typed: typedCode,
        right: pickEmailCode(sentAgainCount),
        wrongCount: wrongCodeCount,
      })

      if (verdict == 'right') {
        return undefined
      }

      setWrongCodeCount(wrongCodeCount + 1)

      if (verdict == 'too-many') {
        return { message: copy.messages.tooManyCodes }
      }

      return { message: copy.messages.wrongCode }
    },

    // The email is really theirs now.
    finishSignUp() {
      setMember(createNewMember(newAccount))
      setWrongPasswordCount(0)
      setWrongPinCount(0)
    },

    // Apple and Google know the email already, so there is no code to type.
    signUpWithoutCode() {
      setMember({ ...createNewMember(copy.person), hasOwnPassword: false })
      setWrongPasswordCount(0)
      setWrongPinCount(0)
    },

    async savePassword(password: string) {
      await waitLikeANetwork()
      change({
        account: { ...member.account, password },
        hasOwnPassword: true,
      })
      setWrongPasswordCount(0)
      setWrongPinCount(0)
    },

    async checkPin(typedPin: string) {
      await waitLikeANetwork()

      const verdict = judgeTry({
        typed: typedPin,
        right: copy.pin,
        wrongCount: wrongPinCount,
      })

      if (verdict == 'right') {
        setWrongPinCount(0)
        return undefined
      }

      setWrongPinCount(wrongPinCount + 1)

      if (verdict == 'too-many') {
        return { message: copy.messages.tooManyPins }
      }

      return { message: copy.messages.wrongPin }
    },

    // Two of them come in after a while, and the third takes longer.
    async inviteFriends() {
      await waitLikeANetwork()

      if (member.friends.length == 0) {
        change({
          friends: copy.friends.map(function invite(friend) {
            return { ...friend, hasJoined: false }
          }),
        })
      }

      for (const [place, milliseconds] of FRIEND_COMES_AFTER.entries()) {
        const friend = copy.friends[place]

        if (friend != null) {
          arrivals.current.push(
            setTimeout(function arrive() {
              letFriendCome(friend.id)
            }, milliseconds),
          )
        }
      }
    },
  }
}

export type AccountServer = ReturnType<typeof useAccount>
