interface Settings {
  personName: string
  email: string
  sendsNews: boolean
  version: string
}

// Sample settings. Ask your own server here, and give back the same shape.
export async function loadSettings(): Promise<Settings> {
  return {
    personName: 'Noa Levi',
    email: 'noa@example.com',
    sendsNews: true,
    version: 'Version 1.0',
  }
}

// Send the change to your own server here.
export async function saveNewsChoice(_sendsNews: boolean) {}

// End the session on your own server here.
export async function signOut() {}
