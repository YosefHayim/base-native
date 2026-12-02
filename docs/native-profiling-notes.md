# Native profiling notes for issue 261

These notes record the official guidance used for the release-build readings on
the benchmark page. The readings are simulator and emulator results, not phone
results.

## Release builds

Expo's local workflow guide says:

> To compile your app locally, you will need to install Android Studio and Xcode on your machine, and then you can either run the build from those tools or use `npx expo run:[android|ios]`. This is most useful when you want to debug your app on a physical device or emulator/simulator using the native debugging tools.

Source: <https://docs.expo.dev/workflow/overview/>

The benchmark builds used `expo run:ios --configuration Release` and
`expo run:android --variant release`.

## iOS: Instruments

Apple's Xcode documentation says:

> Use Instruments to profile and analyze your app, improve performance, and investigate system resource usage.

Source: <https://developer.apple.com/tutorials/data/documentation/xcode.json>

The Xcode performance and metrics index also says:

> Measure, investigate, and address the use of system resources and issues impacting performance using Instruments and Xcode Organizer.

Source: <https://developer.apple.com/tutorials/data/documentation/xcode/performance-and-metrics.json>

## Android: profileable release app

Android Studio's profiling guide says:

> A profileable app is based on the `release` build variant of your app and enables a subset of common profiling tasks without the performance overhead of the debug build.

Source: <https://developer.android.com/studio/profile>

The generated Android manifest therefore includes
`<profileable android:shell="true" />` for the release build used here. The
manifest is generated and gitignored; it is not a source-file change.

## Android: GPU and frame readings

Android's jank-detection guide describes the GPU part of a frame:

> Wait for GPU: This track shows how long the buffer was owned by the GPU. This is the time from when the buffer is sent to the GPU to when the GPU finishes its work on the buffer.

It also gives the important limit:

> This does not indicate that the GPU was working only on this buffer during this time.

Source: <https://developer.android.com/studio/profile/jank-detection>

The benchmark's Android GPU number is the `50th gpu percentile` reported by
`dumpsys gfxinfo <package> framestats` for each scene. It is a rendering
pipeline reading from the emulator, not a phone GPU-utilization percentage.

## Emulator GPU limit

Android's emulator acceleration guide defines the mode used for these runs:

> `host`: Use the GPU on your computer for hardware acceleration.

Source: <https://developer.android.com/studio/run/emulator-acceleration>

The AVD used for the readings was started with `-gpu host`, so its GPU work is
done by the Mac's GPU. It is not equivalent to a phone's GPU.

## Reproducing a scene

The benchmark route accepts `?profile=<kind>` where `<kind>` is `buttons`,
`paper`, `tamagui`, `expoUi`, or `views`. That flag repeats the existing
200-copy sample for that scene so a profiler has a stable workload to sample.
