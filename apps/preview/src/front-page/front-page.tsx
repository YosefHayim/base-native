import { Redirect } from 'expo-router'

// The front page is only for the website. The app on a phone starts with the
// components themselves.
export function FrontPage() {
  return <Redirect href="/components" />
}
