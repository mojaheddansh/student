# Smart Student Assistant

Smart Student Assistant helps students keep their classes, exams and homework in one place. It can read a timetable from an image or PDF with Gemini, and it supports reminders on mobile through Capacitor.

This is a team project by Ahmed Mutaz and Mogahıd Abdellatıf.

## What it does

- Imports a timetable from an image or PDF.
- Tracks classes, exams and homework.
- Includes a focus timer and reminders.
- Supports web, Android and iOS builds through Capacitor.

## Built with

React, TypeScript, Express, Firebase, Gemini and Capacitor.

## Run locally

You need Node.js, a Firebase project and a Gemini API key. Copy `.env.example` to `.env.local`, then add the Firebase Web API key for your project as `VITE_FIREBASE_API_KEY`. The local file is ignored by Git. Configure the Gemini key separately for the server.

```bash
git clone https://github.com/mojaheddansh/student.git
cd student
npm install
npm run dev
```

Firebase project metadata is in `src/firebase-applet-config.json`. The Web API key is supplied at build time. Set `VITE_FIREBASE_API_KEY` in your deployment environment before building the web or mobile app. Firebase Web API keys identify a project and are visible in a running client; protect data with Firebase Security Rules, App Check and suitable key restrictions.

Run `npm run build` to build the web app. For mobile development, use the `cap:add-android` or `cap:add-ios` script once, then `cap:sync` after each web build. Android builds require Android Studio; iOS builds require macOS and Xcode.
