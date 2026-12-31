# Change a copied file

The files in `components/ui/` belong to the app. Change them, but keep the way to newer versions open. Each component is one file there, and what it imports comes from the `touchmade` package.

The steps under "Take a newer version" are for apps with whole folders, from version 4. With one file per component, `npm install touchmade@latest` updates the shared parts, and `npx touchmade add button --diff` shows what is new in the copied file.

The commands here run next to `package.json`, and the paths are the ones of an app with a `src` folder. Without one, leave out `src/`. In a monorepo, the package can lie in the `node_modules` of a folder above.

## Before you change one

- A change to a copied component, such as `text.tsx` or `button.tsx`, also shows in the other copied files that use it. Components that come from the package keep the package's version. Colors, sizes and corners of the whole app belong in `createDesign`.
- For something new around a component, write your own file outside `components/ui/` that uses it.
- For another look, add a new `variant` next to the ones that are there. Keep the old ones, the prop names and the exports.
- Colors come from `design`, inside `createStyles`, as in the rest of the file.

## See what the app changed

The untouched version is in the package, so keep `touchmade` in `package.json`:

```sh
npx touchmade add button --diff
```

It compares every file of the component with the installed version and writes nothing. The line with a minus is the one of the app, the line with a plus is the one of the installed version. `npx touchmade info` lists all components of the app and all changed files.

## Take a newer version

Read [what changed](https://github.com/touchmade/touchmade/blob/main/packages/ui/CHANGELOG.md) first. A new main version can rename props.

Update **all** components of the app together. They share files, and a mix of old and new ones fails the type check.

`--overwrite` replaces every file they need, also the ones the app changed. **Never run it before steps 1 to 3 are done.**

1. Save everything in a commit. `git status` must then show nothing in `components/ui`. If the app has no git, copy the whole `components/ui` folder to a place outside the app first.
2. Before the update, list the files the app changed. Is the installed package newer than version 5.0.0? Then take the list of `npx touchmade info`, because each component has its own folder there and the command below misses files. With 5.0.0 or older, this compares them with the version they came from:

   ```sh
   diff -rq src/components/ui node_modules/touchmade/src | grep differ
   ```

   Does it list nearly every file? Then `node_modules` has another version than the copies, or the app formats them in its own way. Look at each one, and go on with the ones that a person changed.

3. For each of these files, keep the app's file and the old original:

   ```sh
   cp src/components/ui/buttons/button.tsx button.mine.tsx
   cp node_modules/touchmade/src/buttons/button.tsx button.old.tsx
   ```

   In a package newer than 5.0.0 the original is `buttons/button/button.tsx`. Its imports are written in another way, so keep the ones of the app in step 7.

4. Install the new version. Go on only when `npm ls touchmade` shows it:

   ```sh
   npm install touchmade@latest
   npm ls touchmade
   ```

5. List the components of the app, and take the new files of all of them in one command:

   ```sh
   npx touchmade info
   npx touchmade add button card --overwrite
   ```

6. Put the app's changes back into each file from step 3. Is a file not in the new version, because its component got another name? Then leave it for step 8:

   ```sh
   git merge-file button.mine.tsx button.old.tsx src/components/ui/buttons/button.tsx
   mv button.mine.tsx src/components/ui/buttons/button.tsx
   rm button.old.tsx
   ```

7. Solve what is marked with `<<<<<<<`, if anything. Look through `git diff` for lines of the app that are gone: the commit from step 1 still has them. Then correct what the type check finds with the tables of the changelog, and look at the components.
8. A file that isn't in the new version belongs to the user, got another name or isn't needed any more. The changelog has the new names. Add the component under its new name, bring the changes of the app into the new file, and correct the imports. Ask the user before you delete an old file.
