// Should `least` be above `most`, then `most` wins.
export function keepBetween(wanted: number, least: number, most: number) {
  return Math.min(Math.max(wanted, least), most)
}
