// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    tagsInput: TagsInputWords
  }
}

export interface TagsInputWords {
  alreadyOnList: (tag: string) => string
  listIsFull: string
  removeTag: (tag: string) => string
}

export const englishTagsInputWords = {
  alreadyOnList(tag: string) {
    return `“${tag}” is already on the list.`
  },
  listIsFull: 'The list is full. Remove one to add another.',
  // Only heard, with a screen reader.
  removeTag(tag: string) {
    return `Remove ${tag}`
  },
}
