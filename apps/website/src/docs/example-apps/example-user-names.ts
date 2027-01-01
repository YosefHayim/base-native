import copy from '@/components/screens/edit-profile-screen/words.json'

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
