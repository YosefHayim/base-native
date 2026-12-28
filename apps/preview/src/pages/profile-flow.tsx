import { useState } from 'react'
import {
  type EditedProfile,
  EditProfileScreen,
} from 'touchmade/edit-profile-screen'

import copy from '@/copy/edit-profile-screen.json'
import { exampleApp } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import { ProfileExample } from '@/docs/profile-example'

interface ProfileFlowProps {
  startsAt: 'profile' | 'edit'
}

const USER_NAME_MILLISECONDS = 350

// A few user names belong to someone else already.
export async function checkExampleUserName(userName: string) {
  await new Promise(function wait(finish) {
    setTimeout(finish, USER_NAME_MILLISECONDS)
  })

  return {
    isFree: copy.takenUserNames.includes(userName) == false,
    ideas: copy.ideas,
  }
}

// A profile and the screen that changes it. What is saved shows on the profile.
export function ProfileFlow({ startsAt }: ProfileFlowProps) {
  const [step, setStep] = useState(startsAt)
  const [profile, setProfile] = useState<EditedProfile>(copy.profile)

  function openEdit() {
    setStep('edit')
  }

  function openProfile() {
    setStep('profile')
  }

  async function save(nextProfile: EditedProfile) {
    await exampleApp.saysYes()
    setProfile(nextProfile)
    openProfile()
  }

  if (step == 'edit') {
    return (
      <EditProfileScreen
        defaultProfile={profile}
        person={noa}
        onBack={openProfile}
        onCheckUserName={checkExampleUserName}
        onSave={save}
      />
    )
  }

  return (
    <ProfileExample
      person={{
        name: profile.name,
        userName: `@${profile.userName}`,
        line: profile.about,
        person: noa,
      }}
      onEdit={openEdit}
    />
  )
}
