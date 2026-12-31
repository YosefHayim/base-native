// The routes of an app with Expo Router. A new app gets them at its start, and
// an app you already have gets them under /kit, beside its own.
/**
 * @param {object} routes
 * @param {string} routes.routesFolder
 * @param {boolean} routes.isNewApp
 */
export function listRouteFiles({ routesFolder, isNewApp }) {
  let folder = `${routesFolder}/kit`
  let address = '/kit'

  if (isNewApp) {
    folder = routesFolder
    address = ''
  }

  return [
    { path: `${folder}/_layout.tsx`, content: LAYOUT_ROUTE },
    { path: `${folder}/index.tsx`, content: writeHomeRoute(address) },
    { path: `${folder}/[screen].tsx`, content: writeScreenRoute(address) },
  ]
}

const LAYOUT_ROUTE = `import { Stack } from 'expo-router'
import { AppDesign } from '#kit/app-design'

export default function KitLayout() {
  return (
    <AppDesign>
      <Stack screenOptions={{ headerShown: false }} />
    </AppDesign>
  )
}
`

/** @param {string} address */
function writeHomeRoute(address) {
  return `import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { KitHome } from '#kit/kit-home'
import { pieces, screens } from '#kit/picked'

export default function HomeRoute() {
  const router = useRouter()
  const insets = useSafeAreaInsets()

  function handleOpenScreen(screen: string) {
    router.push({ pathname: '${address}/[screen]', params: { screen } })
  }

  return (
    <KitHome
      insets={insets}
      pieces={pieces}
      screens={screens}
      onOpenScreen={handleOpenScreen}
    />
  )
}
`
}

/** @param {string} address */
function writeScreenRoute(address) {
  let home = address

  if (address == '') {
    home = '/'
  }

  return `import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MissingScreen } from '#kit/missing-screen'
import { screens } from '#kit/picked'

type ScreenAddress = { screen: string; id?: string }

// Every screen you picked has its name as its address, such as /cart-screen.
export default function ScreenRoute() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { screen, id } = useLocalSearchParams<ScreenAddress>()

  const pickedScreen = screens.find(function isAsked({ name }) {
    return name == screen
  })

  function openScreen(name: string, nextId?: string) {
    const params: ScreenAddress = { screen: name }

    if (nextId != null) {
      params.id = nextId
    }

    router.push({ pathname: '${address}/[screen]', params })
  }

  function goHome() {
    router.dismissTo('${home}')
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back()
      return
    }

    goHome()
  }

  if (pickedScreen == null) {
    return (
      <MissingScreen insets={insets} screenName={screen} onBack={goBack} />
    )
  }

  const { Screen } = pickedScreen

  return (
    <Screen
      goBack={goBack}
      goHome={goHome}
      id={id}
      insets={insets}
      openScreen={openScreen}
    />
  )
}
`
}
