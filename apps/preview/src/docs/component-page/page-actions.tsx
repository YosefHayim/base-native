import { type ReactNode, useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { Popover, PopoverContent, PopoverTrigger } from 'touchmade/popover'
import { siteUrl } from '@/docs/shell/docs-urls'
import { HoverLink } from '@/docs/shell/hover-link'
import { assistantLists, phoneCodes } from '@/docs/shell/late-page-panels'
import { PhoneSign } from '@/docs/shell/website-signs'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePartBehindButton } from '@/docs/window/use-part-behind-button'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'
import en from '@/en.json'
import { statistics } from '@/statistics/statistics'
import { writeClipboardSample } from './copy-code-button'

type CopyState = 'idle' | 'copied' | 'failed'

const MESSAGE_MILLISECONDS = 1800

// Nobody scans the screen of the phone they hold.
const phoneCodeLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]

const actionsLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { minWidth: 0, width: '100%' } },
]

interface PageProps {
  // Without the address of the site, such as "/components/button".
  path: string
}

interface PageActionsProps extends PageProps {
  // A link to this page as it stands there now.
  readSharedLink: () => string
}

// They only make sense beside a phone, so the app on a phone shows none.
export function PageActions({ path, readSharedLink }: PageActionsProps) {
  if (Platform.OS != 'web') {
    return null
  }

  return (
    <WindowBox
      id="page-actions"
      style={styles.actions}
      windowLooks={actionsLooks}
    >
      <WindowBox id="stage-phone-code" windowLooks={phoneCodeLooks}>
        <PhoneCode path={path} />
      </WindowBox>
      <CopyLink readSharedLink={readSharedLink} />
      <CopyPage menuAlign="end" path={path} question={en.assistantQuestion} />
    </WindowBox>
  )
}

function CopyLink({
  readSharedLink,
}: Pick<PageActionsProps, 'readSharedLink'>) {
  const [copyState, setCopyState] = useCopyState()

  async function copyLink() {
    const isCopied = await writeClipboardSample(readSharedLink())

    if (isCopied) {
      setCopyState('copied')

      return
    }

    setCopyState('failed')
  }

  return (
    <Pressable
      role="button"
      style={[styles.button, styles.linkButton]}
      onPress={copyLink}
    >
      <Icon height={16} name={pickCopyIcon(copyState, 'link')} width={16} />
      <Text aria-live="polite" style={styles.buttonLabel}>
        {linkLabels[copyState]}
      </Text>
    </Pressable>
  )
}

// What a copy button says goes away by itself.
function useCopyState() {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(
    function forgetMessage() {
      if (copyState == 'idle') {
        return
      }

      const timer = setTimeout(function showLabelAgain() {
        setCopyState('idle')
      }, MESSAGE_MILLISECONDS)

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [copyState],
  )

  return [copyState, setCopyState] as const
}

function PhoneCode({ path }: PageProps) {
  const [isCodeOpen, setIsCodeOpen] = useState(false)
  const { Part: QrCode, openEvenWithoutPart } = usePartBehindButton(
    phoneCodes,
    'code',
  )

  function changeOpen(isOpen: boolean) {
    if (isOpen) {
      openEvenWithoutPart(setIsCodeOpen)

      return
    }

    setIsCodeOpen(false)
  }

  return (
    <Popover entrance="none" open={isCodeOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        label={en.openOnPhone}
        style={[styles.button, styles.signButton]}
      >
        <PhoneSign />
      </PopoverTrigger>
      <PopoverContent align="end" style={styles.code}>
        {QrCode != null && (
          <QrCode entrance="none" size="xl" text={`${siteUrl}${path}`} />
        )}
        {QrCode == null && (
          <Text role="status" style={styles.lostPart}>
            {en.partLost}
          </Text>
        )}
        <Text style={styles.codeTitle}>{en.openOnPhone}</Text>
        <Text style={styles.codeLine}>{en.openOnPhoneLine}</Text>
      </PopoverContent>
    </Popover>
  )
}

interface CopyPageProps extends PageProps {
  // What the menu asks an AI assistant, with "{address}" for the text.
  question: string
  // The side of the small arrow where the menu starts.
  menuAlign: 'start' | 'end'
}

// The page as Markdown, for people and for agents.
export function CopyPage({ path, question, menuAlign }: CopyPageProps) {
  const [copyState, setCopyState] = useCopyState()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { Part: AssistantList, openEvenWithoutPart } = usePartBehindButton(
    assistantLists,
    'list',
  )

  const textUrl = `${siteUrl}${path}.md`
  const questionWithAddress = question.replace('{address}', textUrl)

  function changeOpen(isOpen: boolean) {
    if (isOpen) {
      openEvenWithoutPart(setIsMenuOpen)

      return
    }

    setIsMenuOpen(false)
  }

  async function copyPage() {
    setIsMenuOpen(false)

    try {
      // Safari only copies when the text is promised during the press.
      const pageText = new ClipboardItem({ 'text/plain': loadPageText() })

      await navigator.clipboard.write([pageText])
      setCopyState('copied')
      statistics.count('page_copied_for_agent')
    } catch (error) {
      console.warn({ error })
      setCopyState('failed')
    }
  }

  return (
    <View style={styles.split}>
      <Pressable role="button" style={styles.splitMain} onPress={copyPage}>
        <Icon height={16} name={pickCopyIcon(copyState, 'copy')} width={16} />
        <Text aria-live="polite" style={styles.buttonLabel}>
          {pageLabels[copyState]}
        </Text>
      </Pressable>

      <Popover entrance="none" open={isMenuOpen} onOpenChange={changeOpen}>
        <PopoverTrigger label={en.copyPageMore} style={styles.splitMore}>
          <Icon height={16} name="chevron-down" width={16} />
        </PopoverTrigger>
        <PopoverContent align={menuAlign} style={styles.menu}>
          <Pressable role="button" style={styles.choice} onPress={copyPage}>
            <ChoiceWords
              icon="copy"
              line={en.copyMarkdownLine}
              name={en.copyMarkdown}
            />
          </Pressable>
          <ChoiceLink
            address={textUrl}
            icon="file-text"
            line={en.viewPlainTextLine}
            name={en.viewPlainText}
          />
          {AssistantList != null && (
            <AssistantList question={questionWithAddress} />
          )}
          {AssistantList == null && (
            <Text role="status" style={styles.lostPart}>
              {en.partLost}
            </Text>
          )}
        </PopoverContent>
      </Popover>
    </View>
  )
}

// From where this page came, so that it also works before the site is public.
async function loadPageText() {
  const response = await fetch(`${window.location.pathname}.md`)

  if (response.ok == false) {
    throw new Error(`The page answered ${response.status}`)
  }

  return response.text()
}

const linkLabels = {
  idle: en.copyLink,
  copied: en.copyLinkDone,
  failed: en.copyFailed,
}

const pageLabels = {
  idle: en.copyPage,
  copied: en.copyPageDone,
  failed: en.copyFailed,
}

function pickCopyIcon(copyState: CopyState, idleIcon: IconName): IconName {
  switch (copyState) {
    case 'idle':
      return idleIcon

    case 'copied':
      return 'check'

    case 'failed':
      return 'warning'
  }
}

interface ChoiceWordsProps {
  icon: IconName
  name: string
  line: string
  children?: ReactNode
}

interface ChoiceLinkProps extends ChoiceWordsProps {
  address: string
}

function ChoiceLink({ address, icon, name, line }: ChoiceLinkProps) {
  return (
    <HoverLink
      href={{ pathname: address }}
      hoveredStyle={styles.hoveredChoice}
      style={styles.choice}
    >
      <ChoiceWords icon={icon} line={line} name={name}>
        <Icon
          color="mutedForeground"
          height={14}
          name="external-link"
          width={14}
        />
      </ChoiceWords>
    </HoverLink>
  )
}

function ChoiceWords({ icon, name, line, children }: ChoiceWordsProps) {
  return (
    <>
      <View style={styles.choiceSign}>
        <Icon height={16} name={icon} width={16} />
      </View>
      <View style={styles.choiceWords}>
        <Text style={styles.choiceName}>{name}</Text>
        <Text style={styles.choiceLine}>{line}</Text>
      </View>
      {children}
    </>
  )
}

const styles = StyleSheet.create({
  // As wide as its longest messages need, so a message moves nothing.
  actions: {
    flexDirection: 'row',
    gap: 8,
    minWidth: 334,
  },
  linkButton: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  signButton: {
    width: 40,
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  button: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  buttonLabel: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
  },
  code: {
    width: 240,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
  },
  codeTitle: {
    marginTop: 12,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  codeLine: {
    marginTop: 2,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  split: {
    height: 40,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  splitMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingStart: 12,
    paddingEnd: 10,
  },
  splitMore: {
    width: 34,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderStartWidth: 1,
    borderStartColor: docsColors.hairline,
  },
  menu: {
    width: 316,
    padding: 6,
  },
  lostPart: {
    padding: 8,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingStart: 8,
    paddingEnd: 12,
    borderRadius: 11,
  },
  hoveredChoice: {
    backgroundColor: docsColors.fill,
  },
  choiceSign: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 9,
  },
  choiceWords: {
    flex: 1,
  },
  choiceName: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  choiceLine: {
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 17,
  },
})
