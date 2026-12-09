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

You need Node.js, a Firebase project and a Gemini API key. Use `.env.example` as a guide for the environment variables. Keep your API key out of Git.

```bash
git clone https://github.com/mojaheddansh/student.git
cd student
npm install
npm run dev
```

Run `npm run build` to build the web app. For mobile development, use the `cap:add-android` or `cap:add-ios` script once, then `cap:sync` after each web build. Android builds require Android Studio; iOS builds require macOS and Xcode.
