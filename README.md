<div align="center">

# AFXR

**Vehicle maintenance tracking and car health forecasting for iOS and Android.**

Built with Expo and React Native as a recruitment task.

![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)

<br />

<img src="docs/screenshots/garage.png" width="280" alt="Garage screen" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="docs/screenshots/drawer.png" width="280" alt="Navigation drawer with health forecast widget" />

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Running the app](#running-the-app)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Design](#design)

---

## Overview

AFXR shows the owner of a car what needs servicing and when, and how the car's condition will change if nothing is replaced. The interface is in Polish.

All data comes from local seed files, so the app runs right after install. It needs no backend, API keys or account.

## Features

### Garage

- A hero view of the selected car
- **Upcoming replacements**: a list of maintenance items, with a counter showing how many are due soon
- **Mileage**: the latest odometer reading, how long ago it was taken, and a quick update action
- **Inspection**: the due date and a countdown in days
- **Wear-based parts** (brake pads, oil): the purchase date and mileage, the estimated distance left, and the wear percentage
- **Progress bars** coloured by urgency

### Navigation drawer

- A custom side drawer that opens from a curved handle on the screen edge
- A greeting with the user's name, the main menu and a profile shortcut

### Health forecast widget

- A health score for the car, with a status label (for example *Wymaga uwagi*, "needs attention")
- A **12-week forecast chart** of how the score will fall if no parts are replaced, with markers for upcoming service events (oil, inspection)

### Demo data switcher

- A test control in the drawer (`[TEST] Zmień dane`) that switches between three seed datasets, so reviewers can see different cars and states without editing any code

### Motion and feedback

- Entrance animations, press-scale feedback and haptic responses, driven by a shared motion configuration

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Expo](https://expo.dev), [React Native](https://reactnative.dev) |
| Language | TypeScript |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction) (file-based routing) |
| State | React Context (`GarageProvider`, `DrawerProvider`) |
| Data | Local JSON seed data behind a repository layer |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS version) and npm
- One way to run the app: Expo Go on a phone, Xcode (macOS only) or Android Studio. See [Running the app](#running-the-app).

### Installation

```bash
git clone https://github.com/J4k0b-p/afxr.git
cd afxr
npm install
```

### Start the development server

```bash
npx expo start
```

## Running the app

| Target | Command | Requirements |
| --- | --- | --- |
| Physical device | `npx expo start`, then scan the QR code | [Expo Go](https://expo.dev/go) on the device, on the same network as your computer |
| iOS simulator | `npx expo start -i` | macOS with [Xcode](https://apps.apple.com/app/xcode/id497799835) installed and opened once to finish setup |
| Android emulator | `npx expo start -a` | [Android Studio](https://developer.android.com/studio) with a virtual device created in Device Manager |

When the development server is already running, press `i` to open the iOS simulator or `a` to open the Android emulator.

> [!NOTE]
> The iOS simulator runs only on macOS. On Windows or Linux, use the Android emulator or a physical device.

## Project structure

```
afxr/
├── assets/
│   └── images/cars/          # Vehicle images
├── docs/
│   └── screenshots/          # README screenshots
├── src/
│   ├── app/                  # Screens (Expo Router)
│   ├── components/
│   │   ├── drawer/           # Custom drawer: provider, content, edge handle
│   │   ├── garage/           # Car hero, maintenance card, garage provider
│   │   ├── widgets/          # Health forecast widget
│   │   └── ui/               # Reusable primitives: appear, pressable-scale, progress-bar
│   ├── constants/            # Design tokens: theme, typography, motion
│   ├── data/
│   │   ├── seed/             # Seed data: garage, profile, greetings
│   │   ├── garage-repository.ts
│   │   ├── car-images.ts
│   │   └── types.ts
│   ├── hooks/                # use-theme, use-motion, use-profile
│   └── lib/                  # Domain logic: health, maintenance, formatting, greetings, haptics
├── DESIGN.md
└── AGENTS.md
```

## Architecture

- **Repository layer.** UI components never read the seed files directly. All vehicle data goes through `garage-repository.ts`, so the seed data can be replaced with a real API without changing the UI.
- **Domain logic separate from the UI.** Health scoring, the forecast, maintenance calculations and formatting are plain TypeScript functions in `src/lib`. They don't depend on React, so they're easy to test on their own.
- **Central design tokens.** Colours, typography and motion values are defined once in `src/constants` and used across every screen.
- **Typed domain model.** Shared types live in `src/data/types.ts`.

## Design

The visual language, layout principles and motion guidelines are documented in [DESIGN.md](./DESIGN.md).

---

<div align="center">

Author: [J4k0b-p](https://github.com/J4k0b-p)

</div>
