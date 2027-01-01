import type { ProductOption, ProductVariant } from 'touchmade/product-options'

import copy from '@/copy/product-options.json'

import { ApronPicture } from './product-options-apron'

const sizeValues = [
  { id: 's', label: 'S' },
  { id: 'm', label: 'M' },
  { id: 'l', label: 'L' },
  { id: 'xl', label: 'XL' },
]

export const apronOptions: readonly ProductOption[] = [
  {
    id: 'color',
    label: copy.colorLabel,
    values: [
      {
        id: 'moss',
        label: copy.moss,
        swatch: '#66735a',
        picture: <ApronPicture cloth="#66735a" name="moss" strap="#4b5642" />,
      },
      {
        id: 'clay',
        label: copy.clay,
        swatch: '#b2674a',
        picture: <ApronPicture cloth="#b2674a" name="clay" strap="#8b4c34" />,
      },
      {
        id: 'sand',
        label: copy.sand,
        swatch: '#cdbb9c',
        picture: <ApronPicture cloth="#cdbb9c" name="sand" strap="#a8946f" />,
      },
      {
        id: 'ink',
        label: copy.ink,
        swatch: '#343a4a',
        picture: <ApronPicture cloth="#343a4a" name="ink" strap="#222734" />,
      },
    ],
  },
  {
    id: 'size',
    label: copy.sizeLabel,
    values: sizeValues,
    guide: {
      title: copy.guideTitle,
      note: copy.guideNote,
      columns: copy.guideColumns,
      rows: copy.guideRows,
    },
  },
  {
    id: 'material',
    label: copy.materialLabel,
    layout: 'cards',
    values: [
      { id: 'linen', label: copy.linen, description: copy.linenNote },
      { id: 'waxed', label: copy.waxed, description: copy.waxedNote },
    ],
  },
]

const LINEN_CENTS = 6400
const WAXED_CENTS = 8800

// Sand is never waxed, because the wax turns it brown.
const waxedColors = ['moss', 'clay', 'ink']

const everyColor = ['moss', 'clay', 'sand', 'ink']

export const linenVariants = listVariants('linen', LINEN_CENTS, everyColor)
export const waxedVariants = listVariants('waxed', WAXED_CENTS, waxedColors)
export const apronVariants = [...linenVariants, ...waxedVariants]

function listVariants(
  material: string,
  price: number,
  colors: readonly string[],
): ProductVariant[] {
  return colors.flatMap(function listSizes(color) {
    return sizeValues.map(function createVariant({ id: size }) {
      const variant: ProductVariant = {
        choice: { color, size, material },
        price,
      }

      return { ...variant, ...readStock(`${color} ${size} ${material}`) }
    })
  })
}

function readStock(name: string) {
  if (name == 'moss l linen' || name == 'clay xl waxed') {
    return { stock: 0, note: copy.backInMarch }
  }

  if (name == 'moss m waxed') {
    return { stock: 2 }
  }

  return {}
}

export const mugOptions: readonly ProductOption[] = [
  {
    id: 'volume',
    label: copy.volumeLabel,
    values: [
      { id: 'small', label: '180 ml' },
      { id: 'medium', label: '260 ml' },
      { id: 'large', label: '350 ml' },
    ],
  },
  {
    id: 'finish',
    label: copy.finishLabel,
    layout: 'cards',
    values: [
      { id: 'matte', label: copy.matte, description: copy.matteNote },
      { id: 'gloss', label: copy.gloss, description: copy.glossNote },
      { id: 'ash', label: copy.ash, description: copy.ashNote },
    ],
  },
]

export const hebrewVariants: readonly ProductVariant[] = [
  { choice: { color: 'moss', volume: 'small' }, price: 8900 },
  { choice: { color: 'moss', volume: 'medium' }, price: 10900 },
  { choice: { color: 'moss', volume: 'large' }, price: 12900, stock: 0 },
  { choice: { color: 'clay', volume: 'medium' }, price: 10900 },
  { choice: { color: 'clay', volume: 'large' }, price: 12900, stock: 2 },
]

const glossVariants: readonly ProductVariant[] = [
  { choice: { volume: 'small', finish: 'gloss' }, price: 2400 },
  { choice: { volume: 'medium', finish: 'gloss' }, price: 2800 },
  { choice: { volume: 'large', finish: 'gloss' }, price: 3200, stock: 0 },
]

export const mugVariants: readonly ProductVariant[] = [
  ...glossVariants,
  { choice: { volume: 'small', finish: 'matte' }, price: 2400 },
  { choice: { volume: 'medium', finish: 'matte' }, price: 2800 },
  { choice: { volume: 'medium', finish: 'ash' }, price: 4200, stock: 3 },
  { choice: { volume: 'large', finish: 'matte' }, price: 3200 },
  { choice: { volume: 'large', finish: 'ash' }, price: 4600 },
]
