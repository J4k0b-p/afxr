Welcome to your Expo app 👋

This is an Expo project created with create-expo-app.

Get started
Install dependencies
bash
npm install
Start the app
bash
npx expo start

In the output, you'll find options to open the app in a

development build
Android emulator
iOS simulator
Expo Go, a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the src/app directory. This project uses file-based routing.

Running on an emulator / simulator

To open the app straight in an emulator, pass a platform flag when starting:

bash
# iOS simulator
npx expo start -i        # or: npx expo start --ios

# Android emulator
npx expo start -a        # or: npx expo start --android

You can also run npx expo start and press i (iOS) or a (Android) in the terminal once the dev server is running.

Requirements
Platform	What you need
iOS simulator	A Mac with Xcode installed (open it once to finish setup and install a simulator). The iOS simulator does not run on Windows or Linux.
Android emulator	Android Studio with at least one virtual device created in Device Manager. Works on Windows, macOS and Linux.
Physical phone	No emulator needed – install Expo Go on your phone and scan the QR code shown by npx expo start.
