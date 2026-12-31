import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { CheckIcon } from '../icons/single/check-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import { IdentityPiece, PieceStack } from './identity-check-piece'
import {
  type IdentityDocument,
  type IdentityReview,
  type IdentityShot,
  listShots,
  pickShape,
} from './identity-check-rules'
import {
  type IdentityCheckWords,
  nameShape,
} from './identity-check-screen/words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'
import { ScreenRow, ScreenRowGroup } from './screen-row'
import type { IdentityPictures } from './use-identity-pictures'

// What happens to the pictures. The screen says it before the first one, and
// says nothing about it that isn't written here.
export interface IdentityPictureUse {
  purpose: string
  seenBy: string
  keptUntil: string
}

interface PageProps {
  words: IdentityCheckWords
  insets: ScreenInsets
  // How the page comes in, so forward and back look different.
  movement: EntrancePreset
  onBack: (() => void) | undefined
}

interface WhyPageProps extends PageProps {
  reason: string
  pictureUse: IdentityPictureUse
  documents: readonly IdentityDocument[]
  // A small phone shows what happens to the pictures instead of the drawing.
  isShort: boolean
  onPrivacy: (() => void) | undefined
  onStart: () => void
}

// Why it is asked, what is needed, and what happens to the pictures.
export function WhyPage({
  words,
  insets,
  movement,
  reason,
  pictureUse,
  documents,
  isShort,
  onPrivacy,
  onStart,
  onBack,
}: WhyPageProps) {
  const styles = useStyles(createStyles)

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={<ScreenButton label={words.start} onPress={onStart} />}
      insets={insets}
      pageId="why"
      onBack={onBack}
    >
      <Entrance key="why" preset={movement} style={styles.page}>
        {isShort == false && <DocumentStack document={documents[0]} />}
        <Heading line={reason} title={words.title} />

        <View style={styles.uses}>
          <PictureUseRow answer={pictureUse.purpose} question={words.purpose} />
          <PictureUseRow answer={pictureUse.seenBy} question={words.seenBy} />
          <PictureUseRow
            answer={pictureUse.keptUntil}
            question={words.keptUntil}
          />
          {onPrivacy != null && (
            <ScreenRow title={words.privacy} onPress={onPrivacy} />
          )}
        </View>
      </Entrance>
    </ScreenFrame>
  )
}

interface PictureUseRowProps {
  question: string
  answer: string
}

function PictureUseRow({ question, answer }: PictureUseRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.use}>
      <Text style={styles.question}>{question}</Text>
      <Text style={styles.answer}>{answer}</Text>
    </View>
  )
}

interface DocumentPageProps extends PageProps {
  documents: readonly IdentityDocument[]
  onChoose: (document: IdentityDocument) => void
}

export function DocumentPage({
  words,
  insets,
  movement,
  documents,
  onChoose,
  onBack,
}: DocumentPageProps) {
  const styles = useStyles(createStyles)

  return (
    <ScreenFrame
      words={{ back: words.back }}
      insets={insets}
      pageId="document"
      onBack={onBack}
    >
      <Entrance key="document" preset={movement} style={styles.page}>
        <Announcement words={`${words.document}\n${words.documentLine}`} />
        <Heading line={words.documentLine} title={words.document} />

        <ScreenRowGroup>
          {documents.map(function showDocument(document) {
            return (
              <ScreenRow
                key={document.id}
                line={document.line}
                sign={
                  <IdentityPiece
                    shape={pickShape(document, 'front')}
                    width={48}
                  />
                }
                title={document.name}
                onPress={function chooseThis() {
                  onChoose(document)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </Entrance>
    </ScreenFrame>
  )
}

interface ReadyPageProps extends PageProps {
  document: IdentityDocument
  shots: readonly IdentityShot[]
  pictures: IdentityPictures
  isSending: boolean
  problem: string | undefined
  onChoose: (shot: IdentityShot) => void
  onSend: () => void
}

// The last look before the pictures leave the phone.
export function ReadyPage({
  words,
  insets,
  movement,
  document,
  shots,
  pictures,
  isSending,
  problem,
  onChoose,
  onSend,
  onBack,
}: ReadyPageProps) {
  const styles = useStyles(createStyles)
  let title = words.ready
  let line = words.readyLine

  if (isSending) {
    title = words.sending
    line = words.sendingLine
  }

  let news = `${title}\n${line}`

  if (problem != null) {
    news = problem
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <View>
          {problem != null && (
            <Text role="alert" style={styles.problem}>
              {problem}
            </Text>
          )}

          <ScreenButton
            isWaiting={isSending}
            label={words.sendPictures(shots.length)}
            onPress={onSend}
          />
        </View>
      }
      insets={insets}
      pageId="ready"
      onBack={onBack}
    >
      <Entrance key="ready" preset={movement} style={styles.page}>
        <Announcement words={news} />
        <Heading line={line} title={title} />

        <ScreenRowGroup>
          {shots.map(function showPicture(shot) {
            const shape = pickShape(document, shot)
            let line: string | undefined = document.name

            if (shot == 'selfie') {
              line = undefined
            }

            return (
              <ScreenRow
                key={shot}
                disabled={isSending}
                line={line}
                sign={
                  <View style={styles.rowPicture}>
                    <IdentityPiece
                      framed={pictures[shot]}
                      shape={shape}
                      width={ROW_PICTURE_WIDTHS[shape]}
                    />
                  </View>
                }
                style={styles.pictureRow}
                title={nameShape(words, shape)}
                onPress={function lookAtThis() {
                  onChoose(shot)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </Entrance>
    </ScreenFrame>
  )
}

interface AnswerPageProps extends PageProps {
  review: IdentityReview
  document: IdentityDocument | undefined
  onStartAgain: () => void
  onDone: (() => void) | undefined
  onHelp: (() => void) | undefined
}

export function AnswerPage(props: AnswerPageProps) {
  const { review, document, words, onDone } = props

  switch (review.status) {
    case 'waiting':
      return (
        <AnswerFrame
          {...props}
          line={review.line}
          picture={<DocumentStack document={document} isBeingChecked={true} />}
          title={words.waiting}
        />
      )

    case 'accepted':
      return (
        <AnswerFrame
          {...props}
          button={
            onDone != null && (
              <ScreenButton label={words.goOn} onPress={onDone} />
            )
          }
          line={review.line}
          picture={
            <DocumentStack document={document} mark={<AcceptedMark />} />
          }
          title={words.accepted}
        />
      )

    case 'rejected':
      return <RejectedPage {...props} review={review} />
  }
}

interface RejectedPageProps extends AnswerPageProps {
  review: Extract<IdentityReview, { status: 'rejected' }>
}

// Every reason stands over a sketch of the picture it is about. The picture
// itself is gone: it was given back once it arrived.
function RejectedPage({ review, ...props }: RejectedPageProps) {
  const styles = useStyles(createStyles)
  const { words, document, onStartAgain, onHelp } = props
  const { problems } = review

  const needsNewDocument = problems.some(function isAboutDocument({ step }) {
    return step == 'document'
  })

  let title = words.rejected(problems.length)
  let buttonLabel = words.takeAgain

  if (problems.length > 1) {
    buttonLabel = words.takeAllAgain
  }

  if (needsNewDocument) {
    title = words.otherDocument
    buttonLabel = words.chooseDocument
  }

  if (problems.length == 0) {
    title = words.refused
  }

  return (
    <AnswerFrame
      {...props}
      button={
        <View style={styles.ways}>
          {problems.length > 0 && (
            <ScreenButton label={buttonLabel} onPress={onStartAgain} />
          )}
          {onHelp != null && (
            <ScreenButton label={words.help} variant="quiet" onPress={onHelp} />
          )}
        </View>
      }
      line={review.line}
      review={review}
      title={title}
    >
      {problems.map(function showProblem({ step, reason }) {
        let shot: IdentityShot = 'front'

        if (step != 'document') {
          shot = step
        }

        const shape = pickShape(document ?? ANY_CARD, shot)
        let name = nameShape(words, shape)

        if (step == 'document' && document != null) {
          name = document.name
        }

        return (
          <View key={step} style={styles.wrong}>
            <View style={styles.wrongWords}>
              <Text style={styles.question}>{name}</Text>
              <Text style={styles.wrongReason}>{reason}</Text>
            </View>
            <IdentityPiece shape={shape} width={WRONG_PICTURE_WIDTHS[shape]} />
          </View>
        )
      })}
    </AnswerFrame>
  )
}

interface AnswerFrameProps extends AnswerPageProps {
  title: string
  line: string | undefined
  picture?: ReactNode
  button?: ReactNode
  // The reasons, when pictures are needed again.
  children?: ReactNode
}

function AnswerFrame({
  words,
  insets,
  movement,
  review,
  title,
  line,
  picture,
  button,
  children,
  onBack,
}: AnswerFrameProps) {
  const styles = useStyles(createStyles)
  // Reasons are a list to read. Every other answer is one moment.
  const hasReasons = review.status == 'rejected' && review.problems.length > 0
  let news = title

  if (line != null) {
    news = `${title}\n${line}`
  }

  return (
    <ScreenFrame
      words={{ back: words.close }}
      backSign="close"
      footer={button}
      insets={insets}
      pageId={review.status}
      onBack={onBack}
    >
      <Entrance
        key={review.status}
        preset={movement}
        style={[styles.page, hasReasons == false && styles.wholeRoom]}
      >
        <Announcement words={news} />

        {hasReasons == false && (
          <ScreenMoment line={line} picture={picture} title={title} />
        )}

        {hasReasons && <Heading line={line} title={title} />}
        {hasReasons && children}
      </Entrance>
    </ScreenFrame>
  )
}

function AcceptedMark() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <Entrance preset="pop" style={styles.mark}>
      <CheckIcon
        color={design.primaryForeground}
        height={24}
        strokeWidth={2.5}
        width={24}
      />
    </Entrance>
  )
}

interface DocumentStackProps {
  document: IdentityDocument | undefined
  isBeingChecked?: boolean
  mark?: ReactNode
}

function DocumentStack({
  document = ANY_CARD,
  isBeingChecked = false,
  mark,
}: DocumentStackProps) {
  const shapes = listShots(document).map(function readShape(shot) {
    return pickShape(document, shot)
  })

  return (
    <PieceStack isBeingChecked={isBeingChecked} mark={mark} shapes={shapes} />
  )
}

interface HeadingProps {
  title: string
  line: string | undefined
}

function Heading({ title, line }: HeadingProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {line != null && <Text style={styles.line}>{line}</Text>}
    </View>
  )
}

// Somebody who comes back to an answer may not have a document here any more.
const ANY_CARD: IdentityDocument = { id: 'card', name: '', kind: 'card' }

const ROW_PICTURE_WIDTHS = { front: 84, back: 84, page: 76, face: 41 }
const WRONG_PICTURE_WIDTHS = { front: 240, back: 240, page: 220, face: 128 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      gap: 28,
    },
    wholeRoom: {
      flexGrow: 1,
    },
    heading: {
      gap: 8,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    uses: {
      gap: 18,
    },
    use: {
      gap: 2,
    },
    question: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    answer: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 23,
    },
    rowPicture: {
      width: 84,
      alignItems: 'center',
    },
    pictureRow: {
      minHeight: 80,
    },
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
    ways: {
      gap: 4,
    },
    wrong: {
      gap: 14,
    },
    wrongWords: {
      gap: 2,
    },
    wrongReason: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      lineHeight: 25,
    },
    mark: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: design.background,
      borderRadius: 22,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
