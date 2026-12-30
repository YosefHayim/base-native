import { Redirect } from 'expo-router'

// Only for the website, like the front page.
export function NextPage() {
  return <Redirect href="/components" />
}
