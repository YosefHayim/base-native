import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { FlyingPicture } from '../media/flying-picture'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenPicture } from './screen-picture'
import { ScreenTextArea } from './screen-text-area'
import {
  ScreenUserNameField,
  type UserNameFieldWords,
} from './screen-user-name-field'
import { type UserNameCheck, useUserNameCheck } from './use-user-name-check'
import { cleanUserName, SHORTEST_USER_NAME } from './user-name'

export type { DrawnPerson } from '../people/people-description'
export type { UserNameCheck } from './use-user-name-check'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    editProfileScreen: EditProfileWords
  }
}

export interface EditProfileWords
  extends UserNameFieldWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: string
  choosePicture: string
  name: string
  about: string
  aboutExample: string
  // {count} becomes the number of letters.
  lettersLeft: string
  lettersTooMany: string
  save: string
  unsaved: string
  leave: string
  nameMissing: string
  userNameShort: string
  aboutTooLong: string
  failed: string
}

const englishWords = {
  title: 'Edit profile',
  line: 'This is what others see',
  choosePicture: 'Change photo',
  name: 'Name',
  userName: 'User name',
  userNameFree: '{userName} is yours if you want it',
  userNameTaken: '{userName} is taken',
  freeIdeas: 'Still free',
  about: 'About you',
  aboutExample: 'What would you tell someone you just met?',
  lettersLeft: '{count} left',
  lettersTooMany: '{count} too many',
  save: 'Save',
  unsaved: "You haven't saved your changes",
  leave: 'Leave without saving',
  nameMissing: 'Type your name',
  userNameShort: 'Use at least 3 letters or numbers',
  aboutTooLong: 'Make this a little shorter',
  failed: "We couldn't save that. Check your connection and try again.",
}

export interface EditedProfile {
  name: string
  userName: string
  about: string
}

const EMPTY_PROFILE: EditedProfile = { name: '', userName: '', about: '' }

interface EditProfileScreenProps {
  defaultProfile?: EditedProfile
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  aboutLength?: number
  words?: Partial<EditProfileWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onChoosePicture?: (() => void) | undefined
  onCheckUserName?: ((userName: string) => Promise<UserNameCheck>) | undefined
  onSave: (profile: EditedProfile) => ScreenAnswer | Promise<ScreenAnswer>
  onBack?: (() => void) | undefined
}

export function EditProfileScreen({
  defaultProfile = EMPTY_PROFILE,
  picture,
  person,
  flyingPictureId,
  aboutLength = 160,
  words: passedWords,
  insets,
  style,
  onChoosePicture,
  onCheckUserName,
  onSave,
  onBack,
}: EditProfileScreenProps) {
  const words = useWords('editProfileScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const nameField = useRef<TextInputInstance>(null)
  const userNameField = useRef<TextInputInstance>(null)
  const aboutField = useRef<TextInputInstance>(null)

  const [name, setName] = useState(defaultProfile.name)
  const [drawnName, setDrawnName] = useState(defaultProfile.name)
  const [userName, setUserName] = useState(defaultProfile.userName)
  const [about, setAbout] = useState(defaultProfile.about)
  const [isAskedToStay, setIsAskedToStay] = useState(false)

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const userNameCheck = useUserNameCheck({
    userName,
    ownUserName: defaultProfile.userName,
    onCheckUserName,
  })

  const hasChanges =
    name != defaultProfile.name ||
    userName != defaultProfile.userName ||
    about != defaultProfile.about

  const isLeavingHeldUp = hasChanges && isSending == false

  useEffect(
    function holdUpTheBackButtonOfAndroid() {
      if (Platform.OS != 'android' || onBack == null) {
        return
      }

      if (isLeavingHeldUp == false || isAskedToStay) {
        return
      }

      const backPresses = BackHandler.addEventListener(
        'hardwareBackPress',
        function askOnce() {
          setIsAskedToStay(true)

          return true
        },
      )

      return function stopHoldingUp() {
        backPresses.remove()
      }
    },
    [isAskedToStay, isLeavingHeldUp, onBack],
  )

  useEffect(
    function showWhereTheProblemIs() {
      if (problem == null) {
        return
      }

      if (problem.field == 'name') {
        nameField.current?.focus()
      }

      if (problem.field == 'userName') {
        userNameField.current?.focus()
      }

      if (problem.field == 'about') {
        aboutField.current?.focus()
      }

      // The other systems read a changed message by themselves.
      if (Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function readProblemOf(field: keyof EditedProfile) {
    if (problem?.field == field) {
      return problem.message
    }

    return null
  }

  function keepEditing() {
    clearProblem()
    setIsAskedToStay(false)
  }

  function typeName(nextName: string) {
    setName(nextName)
    keepEditing()
  }

  function typeUserName(typed: string) {
    setUserName(cleanUserName(typed))
    keepEditing()
  }

  function typeAbout(nextAbout: string) {
    setAbout(nextAbout)
    keepEditing()
  }

  // The drawing waits for the whole name, so the face doesn't change with every letter.
  function finishName() {
    setDrawnName(name.trim())

    // Someone new gets a user name to start from. It is checked like a typed one.
    if (userName == '') {
      setUserName(cleanUserName(name.trim()))
    }
  }

  function goToUserName() {
    userNameField.current?.focus()
  }

  function goToAbout() {
    aboutField.current?.focus()
  }

  function writeCount(lettersLeft: number) {
    if (lettersLeft < 0) {
      return words.lettersTooMany.split('{count}').join(String(-lettersLeft))
    }

    return words.lettersLeft.split('{count}').join(String(lettersLeft))
  }

  function goBack() {
    if (isLeavingHeldUp && isAskedToStay == false) {
      setIsAskedToStay(true)
      return
    }

    onBack?.()
  }

  function save() {
    setIsAskedToStay(false)

    if (name.trim() == '') {
      setProblem({ field: 'name', message: words.nameMissing })
      return
    }

    if (userName.length < SHORTEST_USER_NAME) {
      setProblem({ field: 'userName', message: words.userNameShort })
      return
    }

    if (userNameCheck.state == 'taken') {
      userNameField.current?.focus()
      return
    }

    if ([...about].length > aboutLength) {
      setProblem({ field: 'about', message: words.aboutTooLong })
      return
    }

    send(function askApp() {
      return onSave({ name: name.trim(), userName, about: about.trim() })
    })
  }

  let backAction: (() => void) | undefined

  if (onBack != null) {
    backAction = goBack
  }

  const isAboutTheScreen = problem != null && problem.field == null

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {isAskedToStay && (
              <Text style={styles.unsaved}>{words.unsaved}</Text>
            )}
            {isAboutTheScreen && (
              <Text style={styles.problem}>{problem.message}</Text>
            )}
          </View>
          <ScreenButton
            isWaiting={isSending}
            label={words.save}
            onPress={save}
          />
          {isAskedToStay && (
            <ScreenButton
              label={words.leave}
              variant="outline"
              onPress={onBack}
            />
          )}
        </>
      }
      insets={insets}
      line={words.line}
      style={style}
      title={words.title}
      onBack={backAction}
    >
      <PictureButton label={words.choosePicture} onPress={onChoosePicture}>
        <FlyingPicture id={flyingPictureId} side={PICTURE_SIDE}>
          <ScreenPicture
            name={drawnName}
            person={person}
            picture={picture}
            side={PICTURE_SIDE}
          />
        </FlyingPicture>
      </PictureButton>

      <View style={styles.fields}>
        <ScreenField
          autoCapitalize="words"
          autoComplete="name"
          autoCorrect={false}
          label={words.name}
          problem={readProblemOf('name')}
          ref={nameField}
          returnKeyType="next"
          submitBehavior="submit"
          textContentType="name"
          value={name}
          onBlur={finishName}
          onChangeText={typeName}
          onSubmitEditing={goToUserName}
        />

        <ScreenUserNameField
          ideas={userNameCheck.ideas}
          problem={readProblemOf('userName')}
          ref={userNameField}
          state={userNameCheck.state}
          userName={userName}
          words={words}
          onChangeUserName={typeUserName}
          onSubmit={goToAbout}
        />

        <ScreenTextArea
          label={words.about}
          maxLength={aboutLength}
          placeholder={words.aboutExample}
          problem={readProblemOf('about')}
          ref={aboutField}
          text={about}
          writeCount={writeCount}
          onChangeText={typeAbout}
        />
      </View>
    </ScreenFrame>
  )
}

interface PictureButtonProps {
  label: string
  children: ReactNode
  onPress: (() => void) | undefined
}

function PictureButton({ label, children, onPress }: PictureButtonProps) {
  const styles = useStyles(createStyles)

  if (onPress == null) {
    return children
  }

  function pickPictureLook({ pressed }: PressableStateCallbackType) {
    return [styles.picture, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickPictureLook}
      onPress={onPress}
    >
      {children}
      <Text style={styles.pictureWords}>{label}</Text>
    </Pressable>
  )
}

const PICTURE_SIDE = 80

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picture: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    pictureWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.55,
    },
    fields: {
      gap: 14,
    },
    unsaved: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
