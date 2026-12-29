import { PermissionPreview } from 'touchmade/permission-preview'

import copy from '@/copy/permission-preview.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const previewWidth = { maxWidth: 340 }

export const permissionPreviewPlayground = createPlayground({
  control: PermissionPreview,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/permission-preview': { PermissionPreview },
  },
  start: (
    <PermissionPreview
      kind="location"
      neverSees={['Your street']}
      precision="approximate"
      sees={['Your town']}
      style={previewWidth}
      title={copy.playgroundTitle}
      onPrecisionChange={changesSetting('precision')}
    />
  ),
  dataTypes: { precision: 'LocationPrecision' },
  leavesOut: ['defaultPrecision'],
})
