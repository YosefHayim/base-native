// The steps of the drawn camera: 0 is 1×, 0.1 is 2× and 0.4 is 5×.
export function readCloseness(zoom: number): number {
  return 1 + zoom * 10
}
