// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    breadcrumb: BreadcrumbWords
  }
}

export interface BreadcrumbWords {
  breadcrumb: string
  earlierPages: (count: number) => string
}

export const englishBreadcrumbWords = {
  // Only heard, with a screen reader.
  breadcrumb: 'The way to this page',
  earlierPages(count: number) {
    if (count == 1) {
      return '1 earlier page'
    }

    return `${count} earlier pages`
  },
}
