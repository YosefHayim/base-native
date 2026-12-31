// Some addresses hold brackets, which would end the link too early.
export function writeLink(text: string | number, address: string) {
  return `[${text}](${address.replace('(', '%28').replace(')', '%29')})`
}
