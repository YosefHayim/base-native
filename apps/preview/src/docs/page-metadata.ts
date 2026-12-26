import en from '../en.json'

export function writeTabTitle(pageTitle: string) {
  return `${pageTitle} | ${en.productName}`
}

export function writeControlMetadata(controlName: string) {
  return {
    title: writeTabTitle(controlName),
    description: `${controlName} for React Native. Copy it into your app and change it as you like.`,
  }
}
