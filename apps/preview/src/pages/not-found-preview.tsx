import { NotFound } from 'base-native/not-found'

import copy from '@/copy/not-found.json'

export function NotFoundPreview() {
  return (
    <NotFound
      code={copy.code}
      homeLabel={copy.home}
      homeNote={copy.homeNote}
      kind="missing"
      message={copy.message}
      searchButtonLabel={copy.searchButton}
      searchLabel={copy.searchLabel}
      searchPlaceholder={copy.searchPlaceholder}
      supportLabel={copy.support}
    />
  )
}
