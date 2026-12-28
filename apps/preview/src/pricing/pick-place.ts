export function pickPlace<Thing>(
  things: readonly Thing[],
  place: number,
): Thing {
  const thing = things[place]

  if (thing == null) {
    throw new Error(`This list has nothing in place ${place}.`)
  }

  return thing
}
