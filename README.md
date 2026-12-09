# At Home Workout Tracker

A phone-friendly workout app built from the 4-week home workout plan. It works with dumbbells, kettlebells, a resistance band, a treadmill and a step.

**What it does**

- Pick a muscle group (lower body, glutes, upper body, core & abs, full body), then a workout. There are 20 pre-built workouts, including the original plan days.
- Choose **Set rounds** (and how many) or **AMRAP** (and how many minutes).
- Choose **Warm up** for a guided, timed warm-up, or **Begin workout** for a 5-second countdown.
- The total workout time runs the whole time. In AMRAP mode a countdown ring shows the time left.
- Tap **Next exercise** to move through each round, then **Rest**. A rest timer counts up until **Next round**.
- Weights are logged during the workout, and the app shows the weight used last time.
- When the workout ends, a **Great Job!** pop-up shows how many workouts were done this week (weeks start Monday), with optional cool-down stretches afterward.
- A calendar shows past workouts and scheduled ones. Workouts can repeat weekly for up to 4 weeks.
- It follows the 4-week plan's progression: suggested rounds and tips for each week.
- Beeps and vibration, a screen that stays on during workouts, and an unfinished workout can be resumed after a reload.
- It installs to the phone's home screen like a normal app and works offline.

Until Firebase is set up, the app runs in **preview mode** and saves data in the browser only. That's handy for trying it out first.

---

## 1. Try it on your computer (optional)

Install [Node.js](https://nodejs.org) (version 18 or newer), then in this folder run:

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). Any sign-in button works in preview mode.

## 2. Create the Firebase project

1. Go to <https://console.firebase.google.com> and click **Create a project**. Google Analytics isn't needed.
2. **Add a web app**: on the project overview, click the `</>` (Web) icon, give it a nickname, and **don't** tick "Firebase Hosting" here. Click **Register app**.
3. Firebase shows a `firebaseConfig` block. Copy those values into **`src/firebaseConfig.js`**, replacing every `PASTE_…` value.
4. Open **`.firebaserc`** and replace `PASTE_PROJECT_ID` with your project ID (it's also shown in the config as `projectId`).

### Turn on sign-in

**Build → Authentication → Get started → Sign-in method**, then enable:

- **Google** (pick a support email, then save)
- **Email/Password** (turn on the first switch, then save)

### Create the database

**Build → Firestore Database → Create database**

- If asked, choose the **Standard** edition.
- Location: `northamerica-northeast1 (Montréal)` is closest to Toronto. This can't be changed later.
- Start in **production mode**.
- Open the **Rules** tab, replace everything with the contents of `firestore.rules`, and click **Publish**. This makes sure each person can only see their own data.

## 3. Host it on GitHub Pages (no terminal needed)

1. Create a new **Public** repository on <https://github.com/new>. GitHub Pages needs a paid plan for private repos. The Firebase config values are safe to be public; the Firestore rules protect the data.
2. Click **uploading an existing file** and drag in everything *inside* the project folder, so `package.json` ends up at the top level of the repo. Commit.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. **Add file → Create new file**, name it `.github/workflows/deploy.yml`, paste the workflow shown in the walkthrough doc, and commit.
5. The **Actions** tab shows the build. When it's green, the app is live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.
6. In Firebase, go to **Authentication → Settings → Authorized domains → Add domain** and add `YOUR-USERNAME.github.io`.

Every change committed to `main` rebuilds and republishes the site automatically. The app reads the repo name itself, so any repo name works.

### Alternative: Firebase Hosting from the terminal

If you prefer Firebase Hosting, set your project ID in `.firebaserc`, then run:

```bash
npm install -g firebase-tools
firebase login
npm install
npm run deploy
```

That deploys the site and the Firestore rules together.

## 4. Install it on her phone

- **iPhone**: open the link in **Safari** → Share button → **Add to Home Screen**.
- **Android**: open the link in **Chrome** → ⋮ menu → **Install app** (or **Add to Home screen**).

The icon is the one in `public/icons`. iPhones don't support vibration, so the beeps carry the cues there. Make sure the phone isn't on silent if she wants to hear them.

---

## Changing the workouts

- **`src/data/exercises.js`**: every exercise, with reps, form tips, whether it uses a weight, and a starting-weight suggestion. Add `seconds: 30` to give an exercise a built-in timer.
- **`src/data/workouts.js`**: the workouts in each muscle group. A workout is just a name and a list of exercise IDs.
- **`src/data/routines.js`**: warm-up and cool-down stretches for each muscle group.
- **`src/data/plan.js`**: the 4-week progression and the weekly goal (3 workouts).

## How the data is stored

Each person's data lives under `users/{their user ID}` in Firestore:

| Path | What's in it |
| --- | --- |
| `users/{uid}` | settings (plan start date, rest target, sound) |
| `users/{uid}/sessions` | finished workouts: date, time, rounds, weights used |
| `users/{uid}/scheduled` | planned workouts |
| `users/{uid}/weights` | latest weight per exercise plus history |

Firestore keeps a copy on the phone, so the app keeps working without signal and syncs when it's back online.

## Troubleshooting

- **"Preview mode" banner still showing after deploying**: `src/firebaseConfig.js` still has a `PASTE_…` value. Fill it in and deploy again.
- **Google sign-in fails with "unauthorized domain"**: in Firebase go to **Authentication → Settings → Authorized domains** and add the domain you're using. The `.web.app` and `.firebaseapp.com` ones are added automatically.
- **Google sign-in doesn't open from the home-screen app on iPhone**: use email and password instead, or sign in once in Safari first.
- **"Missing or insufficient permissions"**: the database rules weren't published. Paste `firestore.rules` into Firestore → Rules and click **Publish**.
- **The app looks out of date after a deploy**: close it fully and reopen it. It updates itself in the background.

## Tech

React 18 + Vite, Firebase Auth and Firestore, and vite-plugin-pwa for install and offline support. Fonts: Barlow and Barlow Condensed, bundled with the app.
