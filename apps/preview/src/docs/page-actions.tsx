import { type ReactNode, useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { Popover, PopoverContent, PopoverTrigger } from 'touchmade/popover'
import { QrCode } from 'touchmade/qr-code'

import en from '../en.json'
import { docsColors } from './docs-colors'
import { siteUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import { PhoneSign } from './website-signs'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestWindowWithRow } from './window-widths'

type CopyState = 'idle' | 'copied' | 'failed'

const MESSAGE_MILLISECONDS = 1800

// Nobody scans the screen of the phone they hold.
const phoneCodeLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]

interface PageActionsProps {
  // Without the address of the site, such as "/components/button".
  path: string
}

// Both only make sense beside a phone, so the app on a phone shows none.
export function PageActions({ path }: PageActionsProps) {
  if (Platform.OS != 'web') {
    return null
  }

  return (
    <View style={looks.actions}>
      <WindowBox id="stage-phone-code" windowLooks={phoneCodeLooks}>
        <PhoneCode path={path} />
      </WindowBox>
      <CopyPage path={path} />
    </View>
  )
}

function PhoneCode({ path }: PageActionsProps) {
  return (
    <Popover entrance="none">
      <PopoverTrigger label={en.openOnPhone} style={looks.button}>
        <PhoneSign />
        <Text style={looks.buttonLabel}>{en.openOnPhone}</Text>
      </PopoverTrigger>
      <PopoverContent align="end" style={looks.code}>
        <QrCode entrance="none" size="xl" text={`${siteUrl}${path}`} />
        <Text style={looks.codeTitle}>{en.openOnPhone}</Text>
        <Text style={looks.codeLine}>{en.openOnPhoneLine}</Text>
      </PopoverContent>
    </Popover>
  )
}

// The page as Markdown, for people and for agents.
function CopyPage({ path }: PageActionsProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const textUrl = `${siteUrl}${path}.md`
  const writtenQuestion = en.assistantQuestion.replace('{address}', textUrl)
  const question = encodeURIComponent(writtenQuestion)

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

  async function copyPage() {
    setIsMenuOpen(false)

    try {
      // Safari only copies when the text is promised during the press.
      const pageText = new ClipboardItem({ 'text/plain': loadPageText() })

      await navigator.clipboard.write([pageText])
      setCopyState('copied')
    } catch (error) {
      console.warn({ error })
      setCopyState('failed')
    }
  }

  return (
    <View style={looks.split}>
      <Pressable role="button" style={looks.splitMain} onPress={copyPage}>
        <Icon height={16} name={pickCopyIcon(copyState)} width={16} />
        <Text aria-live="polite" style={looks.buttonLabel}>
          {pickCopyLabel(copyState)}
        </Text>
      </Pressable>

      <Popover entrance="none" open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <PopoverTrigger label={en.copyPageMore} style={looks.splitMore}>
          <Icon height={16} name="chevron-down" width={16} />
        </PopoverTrigger>
        <PopoverContent align="end" style={looks.menu}>
          <Pressable role="button" style={looks.choice} onPress={copyPage}>
            <ChoiceWords
              icon="copy"
              line={en.copyMarkdownLine}
              name={en.copyMarkdown}
            />
          </Pressable>
          <ChoiceLink
            address={`https://claude.ai/new?q=${question}`}
            icon="chat"
            line={en.openAssistantLine}
            name={en.openClaude}
          />
          <ChoiceLink
            address={`https://chatgpt.com/?q=${question}`}
            icon="chat"
            line={en.openAssistantLine}
            name={en.openChatGpt}
          />
          <ChoiceLink
            address={textUrl}
            icon="file-text"
            line={en.viewPlainTextLine}
            name={en.viewPlainText}
          />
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

function pickCopyLabel(copyState: CopyState) {
  switch (copyState) {
    case 'idle':
      return en.copyPage

    case 'copied':
      return en.copyPageDone

    case 'failed':
      return en.copyFailed
  }
}

function pickCopyIcon(copyState: CopyState): IconName {
  switch (copyState) {
    case 'idle':
      return 'copy'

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
      hoveredStyle={looks.hoveredChoice}
      style={looks.choice}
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
      <View style={looks.choiceSign}>
        <Icon height={16} name={icon} width={16} />
      </View>
      <View style={looks.choiceWords}>
        <Text style={looks.choiceName}>{name}</Text>
        <Text style={looks.choiceLine}>{line}</Text>
      </View>
      {children}
    </>
  )
}

const looks = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 8,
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
    width: 272,
    padding: 6,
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
