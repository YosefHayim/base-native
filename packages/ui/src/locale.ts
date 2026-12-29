import { useLanguage } from './design-provider'
import { useIsInBuiltPage } from './use-is-in-built-page'

const BUILT_PAGE_LOCALE = 'en-US'

// The language of dates: the control's own, or the app's. Without an answer it
// is undefined, and then the phone decides. A page that is built ahead of time
// doesn't know its visitor yet, so it starts in English.
export function useLocale(passedLocale?: string): string | undefined {
  const { locale: appLocale } = useLanguage()
  const isInBuiltPage = useIsInBuiltPage()

  if (passedLocale != null) {
    return passedLocale
  }

  if (appLocale != null) {
    return appLocale
  }

  if (isInBuiltPage) {
    return BUILT_PAGE_LOCALE
  }

  return undefined
}
