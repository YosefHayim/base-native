import { Platform } from 'react-native'

// Words in a drawing do not take the font of the app on the web.
export const WORD_FONT = Platform.select({ web: 'system-ui, sans-serif' })
