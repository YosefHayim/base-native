import type { Href } from 'expo-router'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { CodeText } from '@/docs/component-page/code-box'
import { CopyCodeButton } from '@/docs/component-page/copy-code-button'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import en from '../../en.json'
import { readWrittenPieces, type WrittenPiece } from './written-words'

interface GuideSectionProps {
  // Where a link with # leads.
  id: string
  title: string
  // For things to do one after the other.
  step?: number
  children: ReactNode
}

export function GuideSection({ id, title, step, children }: GuideSectionProps) {
  return (
    <View id={id} style={styles.section} testID="guide-section">
      <Text aria-level={2} role="heading" style={styles.title}>
        {step != null && <Text style={styles.step}>{`${step}  `}</Text>}
        {title}
      </Text>
      {children}
    </View>
  )
}

interface GuideTextProps {
  // Words between two backticks are shown as code.
  lines: readonly string[]
}

export function GuideText({ lines }: GuideTextProps) {
  return lines.map(function showParagraph(line) {
    return (
      <Text key={line} style={styles.text}>
        {readWrittenPieces(line).map(showPiece)}
      </Text>
    )
  })
}

function showPiece({ start, letters, isCode }: WrittenPiece) {
  return (
    <Text
      key={start}
      style={isCode && styles.code}
      {...(isCode && { testID: 'guide-name' })}
    >
      {letters}
    </Text>
  )
}

interface GuideLinkProps {
  href: Href
  label: string
}

export function GuideLink({ href, label }: GuideLinkProps) {
  return (
    <HoverLink
      href={href}
      hoveredStyle={styles.hoveredLink}
      style={styles.link}
    >
      <Text style={styles.linkLabel}>{label}</Text>
      <Icon
        color={docsColors.accent}
        height={16}
        name="arrow-right"
        width={16}
      />
    </HoverLink>
  )
}

interface GuideFileProps {
  // Where the code belongs, such as "src/app/index.tsx".
  name: string
  code: string
}

export function GuideFile({ name, code }: GuideFileProps) {
  return (
    <View style={styles.file}>
      <View style={styles.fileName}>
        <Icon color="mutedForeground" height={15} name="file" width={15} />
        <Text style={styles.fileWords} testID="guide-file">
          {name}
        </Text>
      </View>
      <GuideCode sample={code} />
    </View>
  )
}

interface GuideCodeProps {
  sample: string
}

// Long lines are read by moving them sideways, so code keeps its shape on a
// phone too.
export function GuideCode({ sample }: GuideCodeProps) {
  return (
    <View style={styles.codeBox} testID="guide-code">
      <ScrollView
        contentContainerStyle={styles.codeRoom}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.codePlace}
        tabIndex={0}
      >
        <CodeText sample={sample} />
      </ScrollView>
      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCode}
        sample={sample}
      />
    </View>
  )
}

interface GuidePromptProps {
  words: string
}

// Words for an assistant. They are plain English, so nothing in them is
// colored like code.
export function GuidePrompt({ words }: GuidePromptProps) {
  return (
    <View style={styles.codeBox}>
      <Text selectable style={styles.prompt} testID="guide-output">
        {words}
      </Text>
      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCode}
        sample={words}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    gap: 20,
  },
  title: {
    marginBottom: 2,
    color: design.foreground,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.7,
    lineHeight: 36,
  },
  step: {
    color: docsColors.faint,
    fontVariant: ['tabular-nums'],
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingEnd: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  codePlace: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  codeRoom: {
    paddingStart: 20,
    paddingEnd: 16,
    paddingVertical: 8,
  },
  prompt: {
    flex: 1,
    minWidth: 0,
    paddingStart: 20,
    paddingVertical: 8,
    color: design.foreground,
    fontSize: 15.5,
    lineHeight: 27,
  },
  text: {
    color: docsColors.reading,
    fontSize: 17,
    lineHeight: 29,
  },
  code: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: docsColors.fill,
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 14.5,
  },
  link: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginVertical: -8,
    borderRadius: 6,
  },
  hoveredLink: {
    opacity: 0.7,
  },
  linkLabel: {
    flexShrink: 1,
    color: docsColors.accent,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  file: {
    gap: 8,
  },
  fileName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingStart: 2,
  },
  fileWords: {
    color: design.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: 12.5,
    lineHeight: 18,
  },
})
