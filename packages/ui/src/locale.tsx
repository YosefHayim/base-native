import { createContext, type ReactNode, useContext } from 'react'

import { useIsInBuiltPage } from './use-is-in-built-page'

interface LocaleProviderProps {
  children: ReactNode
  locale: string
}

const BUILT_PAGE_LOCALE = 'en-US'

const sharedLocale = createContext<string | undefined>(undefined)

// For a page or an app that speaks one language, whatever the visitor's browser
// or phone is set to.
export function LocaleProvider({ children, locale }: LocaleProviderProps) {
  return (
    <sharedLocale.Provider value={locale}>{children}</sharedLocale.Provider>
  )
}

// The language of dates. Without an answer it is undefined, and then the phone
// decides. A page that is built ahead of time doesn't know its visitor yet, so
// it starts in English.
export function useLocale(ownLocale?: string): string | undefined {
  const pageLocale = useContext(sharedLocale)
  const isInBuiltPage = useIsInBuiltPage()

  if (ownLocale != null) {
    return ownLocale
  }

  if (pageLocale != null) {
    return pageLocale
  }

  if (isInBuiltPage) {
    return BUILT_PAGE_LOCALE
  }

  return undefined
}
