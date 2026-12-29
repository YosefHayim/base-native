import type { EditedProfile } from 'touchmade/edit-profile-screen'

// A sample person. Ask your own server here, and give back the same shape.
export async function loadEditedProfile(): Promise<EditedProfile> {
  return {
    name: 'Noa Levi',
    userName: 'noa',
    about: 'Makes mugs, drinks tea.',
  }
}

// Send the change to your own server here.
export async function saveProfile(_profile: EditedProfile) {}
