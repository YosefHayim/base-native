import { TextField } from '../text-field/text-field'
import { type MaskedFieldProps, useMask } from './parts'

export { fillMask, type MaskKind } from './parts'

export function MaskedField({
  kind,
  value,
  onChangeText,
  ...settings
}: MaskedFieldProps) {
  const mask = useMask(kind, value, onChangeText)

  return (
    <TextField
      {...settings}
      kind={mask.fieldKind}
      value={mask.shown}
      onChangeText={mask.handleType}
    />
  )
}
