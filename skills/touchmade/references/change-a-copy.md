# Change a copied file

The files in `components/ui/` belong to the app. Change them, but keep the way to newer versions open.

The commands here run in the folder that holds `components/`, such as `src`. There the package is in `../node_modules`. Without a `src` folder, write `node_modules`.

## Before you change one

- Many components share files, such as `text.tsx`, `icon.tsx` and `design.ts`. A change there changes them all. Colors, sizes and corners of the whole app belong in `createDesign`, not in `design.ts`.
- For something new around a component, write your own file outside `components/ui/` that uses it.
- For another look, add a new `variant` next to the ones that are there. Keep the old ones, the prop names and the exports.
- Colors come from `design`, inside `describeLooks`, as in the rest of the file.

## See what the app changed

The untouched version is in the package, so keep `touchmade` in `package.json`:

```sh
npx touchmade add button
git diff --no-index ../node_modules/touchmade/src/button.tsx components/ui/button.tsx
```

The first command never overwrites a changed file. It lists the ones that differ from the installed version. The second shows the change.

## Take a newer version

Read [what changed](https://github.com/touchmade/touchmade/blob/main/packages/ui/CHANGELOG.md) first. A new main version can rename props.

Name **all** components of the app in every command below. They share files, and a mix of old and new ones fails the type check.

`--replace` takes the new version of every file they need, also of the ones the app changed. So commit first, and save the app's changes.

1. Before the update, run `npx touchmade add button card`. If it lists no file, go to step 3.
2. For each file it lists, keep the app's file and the old original:

   ```sh
   cp components/ui/button.tsx button.mine.tsx
   cp ../node_modules/touchmade/src/button.tsx button.old.tsx
   ```

3. Take the new version:

   ```sh
   npm install touchmade@latest
   npx touchmade add button card --replace
   ```

4. Put the app's changes back into each file from step 2:

   ```sh
   git merge-file button.mine.tsx button.old.tsx components/ui/button.tsx
   mv button.mine.tsx components/ui/button.tsx
   rm button.old.tsx
   ```

5. Solve what is marked with `<<<<<<<`, if anything. Then check the types and look at the components.
