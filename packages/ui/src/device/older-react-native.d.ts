// The types of React Native in Expo 55, 56 and 57 lack a few names that every
// newer version has. This file adds them, so the components are written only once,
// with the names of the newest version.
//
// In a newer React Native these names are there already, and TypeScript would call
// them duplicates. "skipLibCheck", which every Expo app has on, keeps it quiet. It
// also hides a name that nobody knows, so GitHub checks this file without it.
// Delete this file when Expo 58 is the oldest version that the kit supports.
import type { ComponentRef, Ref } from 'react'
import type {
  GestureResponderEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'

interface PressedKey {
  readonly key: string
  readonly code: string
  readonly altKey: boolean
  readonly ctrlKey: boolean
  readonly metaKey: boolean
  readonly shiftKey: boolean
  readonly repeat?: boolean | undefined
  readonly isComposing?: boolean | undefined
}

interface ScrolledContent {
  readonly getInnerViewRef: () => ComponentRef<typeof View> | null
}

declare module 'react-native' {
  // What a ref holds. All of them can be measured and focused like a View.
  export type ViewInstance = ComponentRef<typeof View>
  export type TextInstance = ComponentRef<typeof Text> & ViewInstance
  export type PressableInstance = ComponentRef<typeof Pressable> & ViewInstance
  export type TextInputInstance = ComponentRef<typeof TextInput> & ViewInstance
  export type ScrollViewInstance = ComponentRef<typeof ScrollView> &
    ViewInstance &
    ScrolledContent

  export type KeyDownEvent = NativeSyntheticEvent<PressedKey>
  export type KeyUpEvent = NativeSyntheticEvent<PressedKey>

  // A browser sends the keys in every version. Android sends them since Expo 56,
  // and an iPhone never does.
  export interface ViewProps {
    onKeyDown?: ((event: KeyDownEvent) => void) | undefined
    onKeyDownCapture?: ((event: KeyDownEvent) => void) | undefined
    onKeyUp?: ((event: KeyUpEvent) => void) | undefined
    onTouchStartCapture?: ((event: GestureResponderEvent) => void) | undefined
  }

  export interface TextProps {
    ref?: Ref<TextInstance> | undefined
  }

  export interface TextInputProps {
    ref?: Ref<TextInputInstance> | undefined
  }

  // A phone sends the place of the caret together with the text.
  export interface TextInputChangeEventData {
    selection?: { readonly start: number; readonly end: number } | undefined
  }
}
