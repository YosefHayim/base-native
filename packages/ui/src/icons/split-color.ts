// A color number holds four parts of 0 to 255 each: how solid it is, then red,
// green and blue. This takes them apart.
export function splitColorNumber(colorNumber: number) {
  // Android gives the number with a minus sign when the color is very solid.
  const unsignedNumber = (colorNumber + 4294967296) % 4294967296

  const solidity = Math.floor(unsignedNumber / 16777216)
  const red = Math.floor(unsignedNumber / 65536) % 256
  const green = Math.floor(unsignedNumber / 256) % 256
  const blue = unsignedNumber % 256

  return {
    solidColor: `rgb(${red}, ${green}, ${blue})`,
    opacity: solidity / 255,
  }
}
