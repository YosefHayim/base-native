// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    categoryTree: CategoryTreeWords
  }
}

export interface CategoryTreeWords {
  empty: string
  pickedOf: (pickedCount: number, count: number) => string
}

export const englishCategoryTreeWords = {
  empty: 'No categories yet',
  pickedOf(pickedCount: number, count: number) {
    return `${pickedCount} of ${count}`
  },
}
