import { type Ref, useEffect } from 'react'
import {
  AccessibilityInfo,
  ActivityIndicator,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'
import { ScreenField } from './screen-field'

export interface UserNameFieldWords {
  userName: string
  // {userName} becomes the typed one.
  userNameFree: string
  userNameTaken: string
  // Stands before the free ones that can be pressed.
  freeIdeas: string
}

interface ScreenUserNameFieldProps {
  userName: string
  state: 'quiet' | 'checking' | 'free' | 'taken'
  ideas: readonly string[]
  problem: string | null
  words: UserNameFieldWords
  ref: Ref<TextInputInstance>
  onChangeUserName: (userName: string) => void
  onSubmit: () => void
}

export function ScreenUserNameField({
  userName,
  state,
  ideas,
  problem,
  words,
  ref,
  onChangeUserName,
  onSubmit,
}: ScreenUserNameFieldProps) {
  const styles = useStyles(createStyles)
  let shownProblem = problem
  let freeMessage: string | null = null

  if (state == 'taken') {
    shownProblem = words.userNameTaken.split('{userName}').join(userName)
  }

  if (state == 'free' && problem == null) {
    freeMessage = words.userNameFree.split('{userName}').join(userName)
  }

  const news = shownProblem ?? freeMessage

  useEffect(
    function sayNews() {
      // The other systems read a changed message by themselves.
      if (Platform.OS == 'ios' && news != null) {
        AccessibilityInfo.announceForAccessibility(news)
      }
    },
    [news],
  )

  return (
    <View>
      <ScreenField
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        end={<CheckSign state={state} />}
        label={words.userName}
        problem={shownProblem}
        ref={ref}
        returnKeyType="next"
        spellCheck={false}
        submitBehavior="submit"
        value={userName}
        onChangeText={onChangeUserName}
        onSubmitEditing={onSubmit}
      />

      <View accessibilityLiveRegion="polite">
        {freeMessage != null && <Text style={styles.free}>{freeMessage}</Text>}
      </View>

      {state == 'taken' && ideas.length > 0 && (
        <View style={styles.ideas}>
          <Text style={styles.ideasWords}>{words.freeIdeas}</Text>
          {ideas.map(function drawIdea(idea) {
            return (
              <IdeaButton idea={idea} key={idea} onPress={onChangeUserName} />
            )
          })}
        </View>
      )}
    </View>
  )
}

interface CheckSignProps {
  state: ScreenUserNameFieldProps['state']
}

function CheckSign({ state }: CheckSignProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  if (state == 'checking') {
    return (
      <View style={styles.sign}>
        <ActivityIndicator color={design.mutedForeground} size="small" />
      </View>
    )
  }

  if (state == 'free') {
    return (
      <View style={styles.sign}>
        <CheckIcon
          color={design.foreground}
          height={20}
          strokeWidth={2}
          width={20}
        />
      </View>
    )
  }

  return null
}

interface IdeaButtonProps {
  idea: string
  onPress: (idea: string) => void
}

function IdeaButton({ idea, onPress }: IdeaButtonProps) {
  const styles = useStyles(createStyles)

  function pickIdeaLook({ pressed }: PressableStateCallbackType) {
    return [styles.idea, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={idea}
      accessibilityRole="button"
      style={pickIdeaLook}
      onPress={function takeIdea() {
        onPress(idea)
      }}
    >
      <Text style={styles.ideaWords}>{idea}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    sign: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    free: {
      marginBottom: 8,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    ideas: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 18,
    },
    ideasWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    idea: {
      minHeight: 44,
      justifyContent: 'center',
    },
    ideaWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)
