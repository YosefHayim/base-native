const copiedNames = new Set<string>()

// The components somebody copied in this visit, such as "button". They are only
// remembered until the page is closed, so nothing about them is written down.
export const copiedComponents = {
  // The page says what was copied: "/components/button".
  note(pathname: string) {
    const [, section, name] = pathname.split('/')

    if (section != 'components' || name == null || name == '') {
      return
    }

    copiedNames.add(name)
  },

  list(): readonly string[] {
    return [...copiedNames]
  },
}
