# Put a screen together

## A whole screen from the list

It fills its parent, draws its own title and scrolls by itself. Don't put it in a `ScrollView`, and give it `insets`, or the camera covers its title:

```tsx
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SuccessScreen } from '@/components/ui/screens/success-screen'

interface BookedPageProps {
  onDone: () => void
}

export function BookedPage({ onDone }: BookedPageProps) {
  const insets = useSafeAreaInsets()

  return (
    <SuccessScreen
      insets={insets}
      title="Your haircut is booked"
      onDone={onDone}
    />
  )
}
```

It doesn't navigate: `onDone`, `onBack` and the others tell your app to. Change its sentences with `words`. Every sentence must be true in your app, so "We sent you an email" only stays when you send one.

## Your own page

```tsx
import { useState } from 'react'
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/buttons/button'
import type { Design } from '@/components/ui/design/design'
import { useStyles } from '@/components/ui/design/design-provider'
import { TextField } from '@/components/ui/fields/text-field'
import { Text } from '@/components/ui/words-and-labels/text'

interface NamePageProps {
  onSave: (name: string) => void
}

export function NamePage({ onSave }: NamePageProps) {
  const insets = useSafeAreaInsets()
  const styles = useStyles(createStyles)
  const [name, setName] = useState('')

  function saveName() {
    onSave(name)
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.page, { paddingTop: insets.top }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text role="heading" style={styles.title}>
          Your name
        </Text>
        <TextField
          label="Name"
          placeholder="Noa Levi"
          value={name}
          onChangeText={setName}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          disabled={name == ''}
          label="Save"
          size="lg"
          style={styles.mainButton}
          onPress={saveName}
        />
      </View>
    </KeyboardAvoidingView>
  )
}

function createStyles(design: Design) {
  return StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: design.background,
    },
    content: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      padding: 20,
      gap: 24,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
    },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    mainButton: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
    },
  })
}
```

`createStyles` stands outside the component, because its styles are kept per design.

A `section-list`, a chat and every other component that scrolls by itself stands beside a `ScrollView`, never inside it, and gets `style={{ flex: 1 }}`.

## Rules for every screen

- **Space:** 20 at the sides, 24 between sections, 8 to 12 inside one. Use `gap`, not margins. A section title has `design.titleSize`.
- **Light and dark:** a page paints its own `design.background`. The text on it is `design.foreground` or `design.mutedForeground`. Text on `design.primary` is `design.primaryForeground`. Red words are `design.destructiveInk`. Never write a fixed color.
- **Your own words** use `Text` from `components/ui/words-and-labels/text`, so they have the font of the design.
- **Icons:** `Icon` takes the name of a color, such as `color="mutedForeground"`.
- **One main button** on a screen. The others are `outline`, `secondary` or `ghost`.
- **Every request** has a waiting, a failed and an empty state.
- **Keyboard:** `keyboardShouldPersistTaps="handled"` on a `ScrollView` with fields, or the first press on a button only closes the keyboard. A long form goes into a `keyboard-form`.
- **Screen readers:** fill in every `label`, also where it isn't shown. A title of your own has `role="heading"`.
- **Less motion:** the components follow the phone. For a movement of your own, ask `useReducedMotion()` from `components/ui/hooks/use-reduced-motion`.
- **Dates and money:** write them with `Intl` and the language of the app. Prices are whole cents where the text of a component says so.
- **A date for a component**, such as `minDate`, is a `Date` in the time of the phone, not a text.

## Right to left

Use `start` and `end`, never `left` and `right`: `paddingStart`, `marginEnd`, `borderStartWidth`. A phone in Hebrew or Arabic turns the app around by itself. An iPhone only does it for a language that is in `supportedLocales` of the `expo-localization` plugin. The web needs the `direction` component inside the `DesignProvider`. Give it `flex: 1`, or the page shrinks to its content:

```tsx
import type { ReactNode } from 'react'
import { DirectionProvider } from '@/components/ui/design/direction'

interface HebrewAppProps {
  children: ReactNode
}

export function HebrewApp({ children }: HebrewAppProps) {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={{ flex: 1 }}>
      {children}
    </DirectionProvider>
  )
}
```
