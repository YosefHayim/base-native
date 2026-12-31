import { type MaskedFieldProps, useMask } from './masked-field-parts'
import { TextField } from './text-field'

export { fillMask, type MaskKind } from './masked-field-parts'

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
