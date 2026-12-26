import { PermissionPreview } from 'base-native/permission-preview'

import copy from '@/copy/permission-preview.json'

import { createPlayground } from '../playground-section/playground'

export const permissionPreviewPlayground = createPlayground({
  control: PermissionPreview,
  apiRows: copy.api,
  importsByPath: {
    'base-native/permission-preview': { PermissionPreview },
  },
  start: <PermissionPreview />,
})
