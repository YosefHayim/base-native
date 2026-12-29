import type { SearchAnswer, SearchRequest } from 'touchmade/search-screen'

const sampleProducts = [
  { id: 'mug', title: 'Blue mug', line: 'Holds 300 ml', value: '$24' },
  { id: 'bowl', title: 'Breakfast bowl', line: 'Oak glaze', value: '$32' },
  { id: 'vase', title: 'Tall vase', line: '28 cm high', value: '$58' },
  { id: 'plate', title: 'Dinner plate', line: 'Set of two', value: '$46' },
]

export const searchIdeas = ['Mug', 'Vase', 'Plate']

// A sample that looks through the list above. Ask your own server here, and
// pass request.signal to fetch.
export async function searchProducts({
  text,
}: SearchRequest): Promise<SearchAnswer> {
  const searched = text.trim().toLowerCase()
  const foundProducts = sampleProducts.filter(function isFound({ title }) {
    return title.toLowerCase().includes(searched)
  })

  if (foundProducts.length == 0) {
    return { groups: [] }
  }

  return {
    groups: [{ id: 'products', title: 'Products', results: foundProducts }],
  }
}
