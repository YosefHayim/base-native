import type { BodyMeasure, GuideSize } from 'touchmade/size-guide'

export const shirtMeasures: readonly BodyMeasure[] = [
  { id: 'chest', label: 'Chest', how: 'Around the widest part' },
  { id: 'waist', label: 'Waist', how: 'Around the narrowest part' },
]

export const shirtSizes: readonly GuideSize[] = [
  {
    id: 'xs',
    label: 'XS',
    otherName: 'EU 44',
    ranges: { chest: [82, 87], waist: [68, 73] },
  },
  {
    id: 's',
    label: 'S',
    otherName: 'EU 46',
    ranges: { chest: [88, 94], waist: [74, 80] },
  },
  {
    id: 'm',
    label: 'M',
    otherName: 'EU 48',
    ranges: { chest: [95, 102], waist: [81, 88] },
  },
  {
    id: 'l',
    label: 'L',
    otherName: 'EU 52',
    ranges: { chest: [104, 111], waist: [90, 97] },
  },
  {
    id: 'xl',
    label: 'XL',
    otherName: 'EU 56',
    ranges: { chest: [112, 120], waist: [98, 106] },
  },
]

export const footMeasure: readonly BodyMeasure[] = [
  { id: 'foot', label: 'Foot length', how: 'From the heel to the longest toe' },
]

export const shoeSizes: readonly GuideSize[] = [
  { id: '40', label: '40', otherName: 'US 7', ranges: { foot: [25, 25.6] } },
  { id: '41', label: '41', otherName: 'US 8', ranges: { foot: [25.7, 26.2] } },
  {
    id: '42',
    label: '42',
    otherName: 'US 8.5',
    ranges: { foot: [26.3, 26.9] },
  },
  { id: '43', label: '43', otherName: 'US 9.5', ranges: { foot: [27, 27.6] } },
]

export const shirtSizesWithoutM = shirtSizes.map(function sellOutM(size) {
  if (size.id == 'm') {
    return { ...size, disabled: true }
  }

  return size
})
