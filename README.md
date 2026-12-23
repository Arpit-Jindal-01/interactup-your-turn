# Your Turn: InteractUp, reimagined

Someone makes a point in 30 seconds. You record the other side. You send the link to a friend who'll disagree.

Built for Round 1 of the InteractUp Nexus National Hackathon.

- **Live site:** https://interactup-your-turn.vercel.app
- **Walkthrough video:** linked in the Round 1 submission document

## What's in it

| Page | What it does |
|---|---|
| `/` | Today's topic with one side spoken and the other waiting for you. The headline's letters move with whoever is speaking. |
| `/turn` | Seven topics in English and Hindi, one per day |
| `/t/:id` | A private conversation: listen, reply, share, vote |
| `/opportunities` | InteractUp's open competitions, which disappear after their last day, and 13 programmes with their cost |
| `/colleges` | Makes an A4 poster with a QR code, plus a chapter enquiry |
| `/brands` | Live project types and an enquiry form |
| `/team` | Dashboard: post events, check recordings, read enquiries, set the topic. It has a demo that needs no login. |

Anyone who can't speak or listen can type a take, and typed notes or transcripts can be read in place of the audio.

## Run it

```bash
npm install
npm run dev
```

If you empty `projectId` in `src/lib/firebase-config.js`, it saves everything in your own browser, so shared links won't open for other people.

## Connect Firebase (about 10 minutes, free Spark plan)

1. Create a project at console.firebase.google.com and add a **Web app**.
2. **Authentication > Sign-in method:** turn on **Anonymous** and **Google**.
3. **Firestore Database:** create it in production mode, in Mumbai (`asia-south1`).
4. **Firestore > Rules:** paste `firestore.rules` and publish.
5. **Firestore > Indexes:** add a composite index on `threads`: `status` ascending, `createdAt` descending.
6. **Firestore > Data:** create a collection called `admins`. Add a document whose ID is your Google email address. Any field will do.
7. Put the four values from **Project settings** in `src/lib/firebase-config.js`. They are public by design; the rules protect the data.
8. **Authentication > Settings > Authorised domains:** add your live domain.

## How it works

- **React 19, Vite, React Router.** Firebase loads separately from the first screen.
- **Recording:** MediaRecorder captures the voice, then the browser converts it to MP3, because phones record in different formats and don't all play each other's. A full take is about 200 KB and is stored in Firestore, so no paid file storage is needed.
- **Privacy:** recordings are unlisted. A conversation is published only when every speaker ticks the box and the team approves it. Replying to a public conversation starts a new private one.
- **Content:** everything about InteractUp is in `src/data/content.js`.
- **Look:** every colour, text size, space, corner and speed is a token in `src/styles/tokens.css`. Shared parts are in `components.css`, page layouts in `pages.css`.

## Credits

Facts, links and committee photos: interactup.in and InteractUp's Unstop listings, read on 23 December 2026. Fonts: Anybody and Hind (SIL Open Font License). The four sample arguments were written for this demo and use AI voices from elevenlabs.io. They are labelled that way on the site.
