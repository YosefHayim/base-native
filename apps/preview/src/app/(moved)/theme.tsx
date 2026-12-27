import { Redirect, useLocalSearchParams } from 'expo-router'

// The page was called Theme. A link that someone sent keeps its settings.
export default function OldDesignAddress() {
  const settings = useLocalSearchParams()

  return <Redirect href={{ pathname: '/design', params: settings }} />
}
