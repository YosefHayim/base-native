// The workings of the profile form: what is typed, the checks, the saving, the
// cursor and leaving with unsaved changes. How it looks is in profile-form.tsx.
import { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  type StyleProp,
  type TextInputInstance,
  type ViewStyle,
} from 'react-native'

import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import {
  type EditProfileWords,
  useEditProfileWords,
} from '../edit-profile-screen/words'
import { type UserNameCheck, useUserNameCheck } from '../use-user-name-check'
import { cleanUserName, SHORTEST_USER_NAME } from '../user-name'

export interface EditedProfile {
  name: string
  userName: string
  about: string
}

const EMPTY_PROFILE: EditedProfile = { name: '', userName: '', about: '' }

export interface ProfileFormProps {
  defaultProfile?: EditedProfile | undefined
  aboutLength?: number | undefined
  words?: Partial<EditProfileWords> | undefined
  onCheckUserName?: ((userName: string) => Promise<UserNameCheck>) | undefined
  onSave: (profile: EditedProfile) => ScreenAnswer | Promise<ScreenAnswer>
  onBack?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function useProfileForm({
  defaultProfile = EMPTY_PROFILE,
  aboutLength = 160,
  words: passedWords,
  onCheckUserName,
  onSave,
  onBack,
}: ProfileFormProps) {
  const words = useEditProfileWords(passedWords)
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

  let screenProblem: string | null = null

  if (problem != null && problem.field == null) {
    screenProblem = problem.message
  }

  return {
    words,
    // The name as it stands under the finger's last visit, for the drawn face.
    drawnName,
    nameField: {
      autoCapitalize: 'words',
      autoComplete: 'name',
      autoCorrect: false,
      label: words.name,
      problem: readProblemOf('name'),
      ref: nameField,
      returnKeyType: 'next',
      submitBehavior: 'submit',
      textContentType: 'name',
      value: name,
      onBlur: finishName,
      onChangeText: typeName,
      onSubmitEditing: goToUserName,
    } as const,
    userNameField: {
      ideas: userNameCheck.ideas,
      problem: readProblemOf('userName'),
      ref: userNameField,
      state: userNameCheck.state,
      userName,
      words,
      onChangeUserName: typeUserName,
      onSubmit: goToAbout,
    },
    aboutField: {
      label: words.about,
      maxLength: aboutLength,
      placeholder: words.aboutExample,
      problem: readProblemOf('about'),
      ref: aboutField,
      text: about,
      writeCount,
      onChangeText: typeAbout,
    },
    screenProblem,
    askedToStay: isAskedToStay,
    saveButton: {
      label: words.save,
      waiting: isSending,
      onPress: save,
    },
    leave: onBack,
    backAction,
  }
}

export type ProfileFormState = ReturnType<typeof useProfileForm>
