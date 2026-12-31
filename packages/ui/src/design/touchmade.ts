// What every component needs for its styles, in one import: 'touchmade'. Only
// what stays in the package is here. A component has an import of its own,
// because an app can have its own copy of it.
export type { Design } from './design/design'
export {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from './design-provider'
