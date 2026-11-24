import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { HeaderNavigation } from './header-navigation'
import { SocialButton, type SocialPlatform } from './social-button'
import { type FieldKind, TextField } from './text-field'
import { theme } from './theme'

export type SignUpLayout =
  | 'simple'
  | 'header'
  | 'progressPassword'
  | 'splitMockup'
  | 'splitImage'
  | 'splitApp'
  | 'splitQuote'
  | 'card'
  | 'progressChoose'
  | 'splitMockupQuote'
  | 'splitQuoteImage'
  | 'splitArrow'
  | 'sidebarProgress'

interface SignUpWords {
  accountStep: string
  appCaption: string
  appleLabel: string
  chooseStepCaption: string
  closeMenu: string
  confirmPasswordLabel: string
  confirmPasswordPlaceholder: string
  confirmation: string
  createLabel: string
  currentCaption: string
  currentStepLabel: string
  desk: string
  emailLabel: string
  emailPlaceholder: string
  googleLabel: string
  heading: string
  imageCaption: string
  invite: string
  lead: string
  menu: string
  mockupCaption: string
  nameLabel: string
  namePlaceholder: string
  nextLabel: string
  openDesk: string
  passwordLabel: string
  passwordPlaceholder: string
  passwordStep: string
  passwordStepCaption: string
  people: string
  plans: string
  productName: string
  quote: string
  quoteName: string
  quoteRole: string
  workspaceStep: string
}

interface SignUpProps {
  layout: SignUpLayout
  words: SignUpWords
}

interface SignUpActions {
  confirmPassword: (nextRepeat: string) => void
  createDesk: () => void
  typeEmail: (nextEmail: string) => void
  typeName: (nextName: string) => void
  typePassword: (nextPassword: string) => void
}

interface SignUpDraft {
  confirmation: string | null
  typedConfirmPassword: string
  typedEmail: string
  typedName: string
  typedPassword: string
}

interface SignUpView {
  actions: SignUpActions
  draft: SignUpDraft
  layout: SignUpLayout
  words: SignUpWords
}

interface SignUpField {
  fieldKind: FieldKind
  id: string
  label: string
  placeholder: string
  typedLine: string
  typeLine: (nextLine: string) => void
}

interface SignUpSocial {
  label: string
  platform: SocialPlatform
}

interface SignUpStep {
  id: string
  isCurrent: boolean
  name: string
}

interface SignUpHeaderLink {
  name: string
  sublinks: readonly string[]
}

type SignUpPlateSize = 'app' | 'image' | 'mockup'

interface SignUpAccountProps {
  actionLabel: string
  isCard: boolean
  signUp: SignUpView
}

interface SignUpPasswordStepProps {
  actionLabel: string
  caption: string
  showsRepeat: boolean
  signUp: SignUpView
}

interface SignUpSplitProps {
  actionLabel: string
  aside: ReactElement
  signUp: SignUpView
}

interface SignUpHeaderProps {
  words: SignUpWords
}

interface SignUpQuoteProps {
  words: SignUpWords
}

interface SignUpPlateProps {
  caption: string
  size: SignUpPlateSize
}

interface SignUpSocialRowProps {
  appleLabel: string
  googleLabel: string
}

interface SignUpConfirmationProps {
  line: string | null
}

interface SignUpStepNameProps {
  isCurrent: boolean
  name: string
}

interface SignUpSidebarProps {
  signUp: SignUpView
}

const noSublinks: readonly string[] = []
const formMaxWidth = 400
const mockupPlateWidth = 320
const mockupPlateHeight = 280
const imagePlateWidth = 300
const imagePlateHeight = 440
const appPlateWidth = 148
const appPlateHeight = 300
const sidebarWidth = 168
const cardBorderWidth = 1

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    alignItems: 'center',
    padding: theme.dialogGap,
    gap: theme.dialogGap,
  },
  headerScreen: {
    width: '100%',
    alignItems: 'stretch',
    gap: theme.dialogGap,
  },
  split: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: theme.dialogGap,
  },
  form: {
    width: formMaxWidth,
    gap: theme.actionGap,
  },
  card: {
    width: formMaxWidth,
    gap: theme.actionGap,
    padding: theme.dialogGap,
    borderWidth: cardBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  asideColumn: {
    gap: theme.dialogGap,
  },
  asideRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  sidebar: {
    width: sidebarWidth,
    gap: theme.actionGap,
    padding: theme.dialogGap,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.sidebar,
  },
  heading: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  lead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
  },
  stepCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  currentStep: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  restingStep: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  quoteBlock: {
    width: formMaxWidth,
    gap: theme.actionGap,
    justifyContent: 'center',
  },
  quote: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  quoteName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  quoteRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  plate: {
    justifyContent: 'flex-end',
    padding: theme.dialogGap,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  mockupPlate: {
    width: mockupPlateWidth,
    height: mockupPlateHeight,
  },
  imagePlate: {
    width: imagePlateWidth,
    height: imagePlateHeight,
  },
  appPlate: {
    width: appPlateWidth,
    height: appPlateHeight,
  },
  plateCaption: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
})

function pickFormLook(isCard: boolean) {
  const isOnCard = isCard

  if (isOnCard) {
    return looks.card
  }

  return looks.form
}

function pickPlateSize(size: SignUpPlateSize) {
  switch (size) {
    case 'app':
      return looks.appPlate

    case 'image':
      return looks.imagePlate

    case 'mockup':
      return looks.mockupPlate
  }
}

function pickStepLook(isCurrent: boolean) {
  const isThisStepCurrent = isCurrent

  if (isThisStepCurrent) {
    return looks.currentStep
  }

  return looks.restingStep
}

function readAccountFields(signUp: SignUpView): readonly SignUpField[] {
  const nameField: SignUpField = {
    fieldKind: 'text',
    id: 'name',
    label: signUp.words.nameLabel,
    placeholder: signUp.words.namePlaceholder,
    typedLine: signUp.draft.typedName,
    typeLine: signUp.actions.typeName,
  }

  const emailField: SignUpField = {
    fieldKind: 'email',
    id: 'email',
    label: signUp.words.emailLabel,
    placeholder: signUp.words.emailPlaceholder,
    typedLine: signUp.draft.typedEmail,
    typeLine: signUp.actions.typeEmail,
  }

  const passwordField: SignUpField = {
    fieldKind: 'password',
    id: 'password',
    label: signUp.words.passwordLabel,
    placeholder: signUp.words.passwordPlaceholder,
    typedLine: signUp.draft.typedPassword,
    typeLine: signUp.actions.typePassword,
  }

  return [nameField, emailField, passwordField]
}

function readPasswordFields(
  showsRepeat: boolean,
  signUp: SignUpView,
): readonly SignUpField[] {
  const passwordField: SignUpField = {
    fieldKind: 'password',
    id: 'password',
    label: signUp.words.passwordLabel,
    placeholder: signUp.words.passwordPlaceholder,
    typedLine: signUp.draft.typedPassword,
    typeLine: signUp.actions.typePassword,
  }

  const isRepeatHidden = showsRepeat == false

  if (isRepeatHidden) {
    return [passwordField]
  }

  const repeatField: SignUpField = {
    fieldKind: 'password',
    id: 'repeat',
    label: signUp.words.confirmPasswordLabel,
    placeholder: signUp.words.confirmPasswordPlaceholder,
    typedLine: signUp.draft.typedConfirmPassword,
    typeLine: signUp.actions.confirmPassword,
  }

  return [passwordField, repeatField]
}

function readHeaderLink(name: string): SignUpHeaderLink {
  const link: SignUpHeaderLink = {
    name,
    sublinks: noSublinks,
  }

  return link
}

function readHeaderLinks(words: SignUpWords): readonly SignUpHeaderLink[] {
  const names = [words.desk, words.people, words.plans]

  return names.map(readHeaderLink)
}

function readSignUpSteps(words: SignUpWords): readonly SignUpStep[] {
  const accountStep: SignUpStep = {
    id: 'account',
    isCurrent: true,
    name: words.accountStep,
  }

  const passwordStep: SignUpStep = {
    id: 'password',
    isCurrent: false,
    name: words.passwordStep,
  }

  const workspaceStep: SignUpStep = {
    id: 'workspace',
    isCurrent: false,
    name: words.workspaceStep,
  }

  return [accountStep, passwordStep, workspaceStep]
}

function showSignUpField(field: SignUpField) {
  return (
    <TextField
      key={field.id}
      fieldKind={field.fieldKind}
      label={field.label}
      placeholder={field.placeholder}
      typedText={field.typedLine}
      onType={field.typeLine}
    />
  )
}

function showSocialButton(social: SignUpSocial) {
  return (
    <SocialButton
      key={social.platform}
      label={social.label}
      platform={social.platform}
      tone="gray"
    />
  )
}

function showSignUpStep(step: SignUpStep) {
  return (
    <SignUpStepName
      key={step.id}
      isCurrent={step.isCurrent}
      name={step.name}
    />
  )
}

function SignUpConfirmation({ line }: SignUpConfirmationProps) {
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
      {line}
    </Text>
  )
}

function SignUpSocialRow({ appleLabel, googleLabel }: SignUpSocialRowProps) {
  const socials: readonly SignUpSocial[] = [
    { label: googleLabel, platform: 'google' },
    { label: appleLabel, platform: 'apple' },
  ]

  return (
    <View style={looks.socialRow}>{socials.map(showSocialButton)}</View>
  )
}

function SignUpStepName({ isCurrent, name }: SignUpStepNameProps) {
  const stepLook = pickStepLook(isCurrent)

  return (
    <Text accessibilityState={{ selected: isCurrent }} style={stepLook}>
      {name}
    </Text>
  )
}

function SignUpPlate({ caption, size }: SignUpPlateProps) {
  const sizeLook = pickPlateSize(size)

  return (
    <View style={[looks.plate, sizeLook]}>
      <Text style={looks.plateCaption}>{caption}</Text>
    </View>
  )
}

function SignUpQuote({ words }: SignUpQuoteProps) {
  return (
    <View style={looks.quoteBlock}>
      <Text style={looks.quote}>{words.quote}</Text>
      <Text style={looks.quoteName}>{words.quoteName}</Text>
      <Text style={looks.quoteRole}>{words.quoteRole}</Text>
    </View>
  )
}

function SignUpHeader({ words }: SignUpHeaderProps) {
  const links = readHeaderLinks(words)

  return (
    <HeaderNavigation
      closeMenuLabel={words.closeMenu}
      currentCaption={words.currentCaption}
      links={links}
      menuLabel={words.menu}
      primaryAction={words.openDesk}
      productName={words.productName}
      secondaryAction={words.invite}
      tier="simple"
    />
  )
}

function SignUpAccount({ actionLabel, isCard, signUp }: SignUpAccountProps) {
  const fields = readAccountFields(signUp)
  const formLook = pickFormLook(isCard)

  return (
    <View style={formLook}>
      <Text style={looks.heading}>{signUp.words.heading}</Text>

      <Text style={looks.lead}>{signUp.words.lead}</Text>

      {fields.map(showSignUpField)}

      <Button label={actionLabel} onPress={signUp.actions.createDesk} />

      <SignUpConfirmation line={signUp.draft.confirmation} />

      <SignUpSocialRow
        appleLabel={signUp.words.appleLabel}
        googleLabel={signUp.words.googleLabel}
      />
    </View>
  )
}

function SignUpPasswordStep({
  actionLabel,
  caption,
  showsRepeat,
  signUp,
}: SignUpPasswordStepProps) {
  const fields = readPasswordFields(showsRepeat, signUp)

  return (
    <View style={looks.form}>
      <Text style={looks.stepCaption}>{caption}</Text>
      {fields.map(showSignUpField)}
      <Button label={actionLabel} onPress={signUp.actions.createDesk} />
    </View>
  )
}

function SignUpSplit({ actionLabel, aside, signUp }: SignUpSplitProps) {
  return (
    <View style={looks.split}>
      <SignUpAccount
        actionLabel={actionLabel}
        isCard={false}
        signUp={signUp}
      />
      {aside}
    </View>
  )
}

function SignUpSidebar({ signUp }: SignUpSidebarProps) {
  const steps = readSignUpSteps(signUp.words)

  return (
    <View style={looks.screen}>
      <View style={looks.split}>
        <View style={looks.sidebar}>
          <Text style={looks.stepCaption}>
            {signUp.words.currentStepLabel}
          </Text>
          {steps.map(showSignUpStep)}
        </View>

        <SignUpAccount
          actionLabel={signUp.words.createLabel}
          isCard={false}
          signUp={signUp}
        />
      </View>
    </View>
  )
}

function readSignUpLayout(signUp: SignUpView): ReactElement {
  switch (signUp.layout) {
    case 'simple':
      return (
        <View style={looks.screen}>
          <SignUpAccount
            actionLabel={signUp.words.createLabel}
            isCard={false}
            signUp={signUp}
          />
        </View>
      )

    case 'header':
      return (
        <View style={looks.headerScreen}>
          <SignUpHeader words={signUp.words} />

          <View style={looks.screen}>
            <SignUpAccount
              actionLabel={signUp.words.createLabel}
              isCard={false}
              signUp={signUp}
            />
          </View>
        </View>
      )

    case 'progressPassword':
      return (
        <View style={looks.screen}>
          <SignUpPasswordStep
            actionLabel={signUp.words.nextLabel}
            caption={signUp.words.passwordStepCaption}
            showsRepeat
            signUp={signUp}
          />
        </View>
      )

    case 'splitMockup':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={
              <SignUpPlate
                caption={signUp.words.mockupCaption}
                size="mockup"
              />
            }
            signUp={signUp}
          />
        </View>
      )

    case 'splitImage':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={
              <SignUpPlate caption={signUp.words.imageCaption} size="image" />
            }
            signUp={signUp}
          />
        </View>
      )

    case 'splitApp':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={
              <SignUpPlate caption={signUp.words.appCaption} size="app" />
            }
            signUp={signUp}
          />
        </View>
      )

    case 'splitQuote':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={<SignUpQuote words={signUp.words} />}
            signUp={signUp}
          />
        </View>
      )

    case 'card':
      return (
        <View style={looks.screen}>
          <SignUpAccount
            actionLabel={signUp.words.createLabel}
            isCard
            signUp={signUp}
          />
        </View>
      )

    case 'progressChoose':
      return (
        <View style={looks.screen}>
          <SignUpPasswordStep
            actionLabel={signUp.words.createLabel}
            caption={signUp.words.chooseStepCaption}
            showsRepeat={false}
            signUp={signUp}
          />
        </View>
      )

    case 'splitMockupQuote':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={
              <View style={looks.asideColumn}>
                <SignUpPlate
                  caption={signUp.words.mockupCaption}
                  size="mockup"
                />
                <SignUpQuote words={signUp.words} />
              </View>
            }
            signUp={signUp}
          />
        </View>
      )

    case 'splitQuoteImage':
      return (
        <View style={looks.screen}>
          <SignUpSplit
            actionLabel={signUp.words.createLabel}
            aside={
              <View style={looks.asideRow}>
                <SignUpQuote words={signUp.words} />
                <SignUpPlate
                  caption={signUp.words.imageCaption}
                  size="image"
                />
              </View>
            }
            signUp={signUp}
          />
        </View>
      )

    case 'splitArrow':
      return (
        <View style={looks.screen}>
          <SignUpAccount
            actionLabel={signUp.words.nextLabel}
            isCard={false}
            signUp={signUp}
          />
        </View>
      )

    case 'sidebarProgress':
      return <SignUpSidebar signUp={signUp} />
  }
}

export function SignUp({ layout, words }: SignUpProps) {
  const [typedName, setTypedName] = useState('')
  const [typedEmail, setTypedEmail] = useState('')
  const [typedPassword, setTypedPassword] = useState('')
  const [typedConfirmPassword, setTypedConfirmPassword] = useState('')
  const [confirmation, setConfirmation] = useState<string | null>(null)

  function handleNameType(nextName: string) {
    setTypedName(nextName)
  }

  function handleEmailType(nextEmail: string) {
    setTypedEmail(nextEmail)
  }

  function handlePasswordType(nextPassword: string) {
    setTypedPassword(nextPassword)
  }

  function handleConfirmPasswordType(nextRepeat: string) {
    setTypedConfirmPassword(nextRepeat)
  }

  function handleCreatePress() {
    const isNameMissing = typedName == ''

    if (isNameMissing) {
      return
    }

    const isEmailMissing = typedEmail == ''

    if (isEmailMissing) {
      return
    }

    setConfirmation(words.confirmation)
  }

  const actions: SignUpActions = {
    confirmPassword: handleConfirmPasswordType,
    createDesk: handleCreatePress,
    typeEmail: handleEmailType,
    typeName: handleNameType,
    typePassword: handlePasswordType,
  }

  const draft: SignUpDraft = {
    confirmation,
    typedConfirmPassword,
    typedEmail,
    typedName,
    typedPassword,
  }

  const signUp: SignUpView = {
    actions,
    draft,
    layout,
    words,
  }

  return readSignUpLayout(signUp)
}
