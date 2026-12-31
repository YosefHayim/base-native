import { StyleSheet, View } from 'react-native'
import { ChipGroup } from '../../choices/chip-group/chip-group'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { NumberField } from '../../fields/number-field/number-field'
import { Textarea } from '../../fields/textarea/textarea'
import { FileUpload } from '../../media/file-upload/file-upload'
import { Text } from '../../words-and-labels/text/text'
import {
  findById,
  type LineProblem,
  type ReturnLine,
  type ReturnPhoto,
  type ReturnReason,
} from './rules'
import type { ReturnItemsWords } from './words'

export interface PhotoActions {
  onAddPhoto?: ((itemId: string) => void) | undefined
  onRemovePhoto?: ((photoId: string) => void) | undefined
  onRetryPhoto?: ((photoId: string) => void) | undefined
}

interface ItemQuestionsProps extends PhotoActions {
  line: ReturnLine
  // How many can go back.
  most: number
  reasons: readonly ReturnReason[]
  photos: readonly ReturnPhoto[]
  // Null until somebody tried to send it.
  problem: LineProblem | null
  isDisabled: boolean
  words: ReturnItemsWords
  onLineChange: (line: ReturnLine) => void
}

// Everything the shop asks about one item. A photo and a note only for the
// reasons that need them.
export function ItemQuestions({
  line,
  most,
  reasons,
  photos,
  problem,
  isDisabled,
  words,
  onLineChange,
  onAddPhoto,
  onRemovePhoto,
  onRetryPhoto,
}: ItemQuestionsProps) {
  const styles = useStyles(createStyles)
  const reason = findById(reasons, line.reasonId)

  const chips = reasons.map(function toChip({ id, label }) {
    return { value: id, label }
  })

  function changeQuantity(quantity: number | null) {
    onLineChange({ ...line, quantity: quantity ?? 0 })
  }

  function chooseReason(reasonId: string) {
    onLineChange({ ...line, reasonId })
  }

  function writeNote(note: string) {
    onLineChange({ ...line, note })
  }

  function addPhoto() {
    onAddPhoto?.(line.itemId)
  }

  function removePhoto(photoId: string) {
    onRemovePhoto?.(photoId)
  }

  function retryPhoto(photoId: string) {
    onRetryPhoto?.(photoId)
  }

  return (
    <>
      {most > 1 && (
        <View style={styles.question}>
          <NumberField
            disabled={isDisabled}
            entrance="none"
            label={words.howMany(most)}
            max={most}
            min={1}
            value={line.quantity || null}
            onValueChange={changeQuantity}
          />
          {problem == 'quantity' && <Problem line={words.quantityMissing} />}
        </View>
      )}

      <View style={styles.question}>
        <ChipGroup
          chips={chips}
          disabled={isDisabled}
          entrance="none"
          label={words.reason}
          size="sm"
          type="single"
          value={line.reasonId ?? ''}
          onValueChange={chooseReason}
        />
        {problem == 'reason' && <Problem line={words.reasonMissing} />}
      </View>

      {reason?.needsNote && (
        <View style={styles.question}>
          <Text style={styles.label}>{words.note}</Text>
          <Textarea
            disabled={isDisabled}
            entrance="none"
            invalid={problem == 'note'}
            label={words.note}
            value={line.note}
            onChangeText={writeNote}
          />
          {problem == 'note' && <Problem line={words.noteMissing} />}
        </View>
      )}

      {reason?.needsPhoto && onAddPhoto != null && (
        <View style={styles.question}>
          <FileUpload
            disabled={isDisabled}
            entrance="none"
            files={photos}
            hint={words.photoHint}
            prompt={words.addPhoto}
            retryLabel={words.tryAgain}
            onPress={addPhoto}
            onRemove={removePhoto}
            onRetry={retryPhoto}
          />
          {problem == 'photo' && <Problem line={words.photoMissing} />}
          {problem == 'uploading' && <Problem line={words.photoUploading} />}
        </View>
      )}
    </>
  )
}

interface ProblemProps {
  line: string
}

export function Problem({ line }: ProblemProps) {
  const styles = useStyles(createStyles)

  return <Text style={styles.problem}>{line}</Text>
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    question: {
      gap: 8,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
