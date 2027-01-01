import { useEffect, useRef, useState } from 'react'
import type { InvitedFriend } from 'touchmade/invite-screen'

import profileCopy from '@/components/screens/edit-profile-screen/words.json'
import inviteCopy from '@/components/screens/invite-screen/words.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { useExampleNotifications } from '@/docs/example-apps/notifications-example'
import { useExampleSettings } from '@/docs/example-apps/settings-example'

import type { SentFile } from './file-rules'
import { localFiles } from './local-files'
import copy from './settings.json'
import type { Plan } from './settings-rules'

const FRIEND_COMES_AFTER = 2400

interface Member {
  profile: typeof profileCopy.profile
  // A photo from this computer. Without one, the name gets its own drawing.
  photo: SentFile | null
  plan: Plan | null
  friends: InvitedFriend[]
  // Nothing until somebody has chosen.
  privacyIds: string[] | null
  hasNewPassword: boolean
  hasAgreed: boolean
}

const firstMember: Member = {
  profile: profileCopy.profile,
  photo: null,
  plan: null,
  friends: inviteCopy.friends,
  privacyIds: null,
  hasNewPassword: false,
  hasAgreed: false,
}

// Stands in for the server and keeps everything while the walk is open. All of
// it is forgotten with the page.
export function useSettings() {
  const [member, setMember] = useState(firstMember)
  const switches = useExampleSettings()
  const news = useExampleNotifications()
  const arrival = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const photos = useRef<SentFile[]>([])

  useEffect(function letGoAtTheEnd() {
    const openedPhotos = photos.current

    return function letGo() {
      clearTimeout(arrival.current)

      for (const photo of openedPhotos) {
        localFiles.release(photo)
      }
    }
  }, [])

  function change(changes: Partial<Member>) {
    setMember(function changeSome(current) {
      return { ...current, ...changes }
    })
  }

  function letEverybodyIn() {
    setMember(function joinAll(current) {
      const friends = current.friends.map(function join(friend) {
        if (friend.hasJoined) {
          return friend
        }

        return { ...friend, hasJoined: true, line: copy.invitation.justNow }
      })

      return { ...current, friends }
    })
  }

  return {
    member,
    change,
    switches,
    news,

    async saveProfile(profile: Member['profile']) {
      await exampleApp.saysYes()
      change({ profile })
    },

    // Kept until the walk closes, because Undo brings the one before back.
    keepPhoto(photo: SentFile) {
      photos.current.push(photo)
    },

    waitForFriend() {
      clearTimeout(arrival.current)
      arrival.current = setTimeout(letEverybodyIn, FRIEND_COMES_AFTER)
    },
  }
}

export type SettingsServer = ReturnType<typeof useSettings>
