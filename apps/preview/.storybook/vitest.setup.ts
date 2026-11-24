import { setProjectAnnotations } from '@storybook/react-native-web-vite'
import { beforeAll } from 'vitest'

import * as previewAnnotations from './preview'

const annotations = setProjectAnnotations([previewAnnotations])

beforeAll(annotations.beforeAll)
