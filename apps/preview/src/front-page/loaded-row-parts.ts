import { createLateParts } from '@/docs/window/late-parts'

import { type RowPartName, rowPartLoaders } from './row-part-loaders'

export const loadedRowParts = createLateParts<RowPartName>(
  function loadRowPart(name) {
    return rowPartLoaders[name]()
  },
)
