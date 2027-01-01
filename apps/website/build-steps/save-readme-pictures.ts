import { writeFileSync } from 'node:fs'

import { drawReadmePictures } from './readme-art/pictures.ts'

const picturesFolder = new URL('../../../.github/readme/', import.meta.url)

for (const { file, svg } of drawReadmePictures()) {
  writeFileSync(new URL(file, picturesFolder), svg)
}
