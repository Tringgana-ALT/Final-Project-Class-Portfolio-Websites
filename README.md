# X RPL Class Portfolio

A single-page portfolio website for the X RPL (Software Engineering) class. The site presents class information, leadership, class members, a Monday-to-Saturday schedule, event documentation, and a realtime public comment board.

**Repository:** [Tringgana-ALT/Final-Project-Class-Portfolio-Websites](https://github.com/Tringgana-ALT/Final-Project-Class-Portfolio-Websites)

## Highlights

- Responsive class portfolio with light and dark themes
- Class profile, values, academic year, leadership, and roster
- Interactive organization chart and member roster dialog
- Monday-to-Saturday class schedule
- Gallery for class activities
- Realtime comment board powered by Firebase Realtime Database
- Input sanitization, submission throttling, duplicate protection, and Firebase security rules
- GSAP-powered visual interactions and scroll behavior
- Content validation for class data and gallery assets

## Tech Stack

| Area | Technology |
| --- | --- |
| Runtime | JavaScript ES modules |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Styling utilities | Tailwind CSS CDN |
| Build and development server | Vite 8 |
| Animation | GSAP 3 with ScrollTrigger |
| Icons | Phosphor Icons CDN |
| Fonts | Plus Jakarta Sans and Fira Code from Google Fonts |
| Realtime data | Firebase Realtime Database |
| Content validation | Node.js ESM script |
| Package management | npm |

The application has no frontend framework such as React or Vue. UI components are generated and updated directly through the browser DOM API.

## Architecture

```text
index.html
  |
  +-- src/main.js
       |
       +-- src/styles.css
       +-- src/renderLanding.js ------ src/data/classProfile.js
       +-- src/interactions.js
       +-- src/comments.js ----------- src/firebase.js
                                      |
                                      +-- Firebase Realtime Database: /comments
```

### Key modules

- `index.html` - Page structure, navigation, sections, dialogs, and comment form markup.
- `src/main.js` - Application entry point. Loads styles, renders content, initializes interactions, and starts the comment system.
- `src/data/classProfile.js` - Central source for class metadata, leadership, roster, schedule, values, and gallery entries.
- `src/renderLanding.js` - Converts source data into DOM content for the hero, organization chart, gallery, schedule, and footer.
- `src/interactions.js` - Handles theme switching, navigation, dialogs, scroll state, and interface animations.
- `src/comments.js` - Sanitizes and validates comments, listens to realtime updates, prevents duplicate submissions, and manages submission state.
- `src/firebase.js` - Reads Vite environment variables and creates the Firebase Realtime Database reference.
- `src/status.js` - Handles visible status announcements.
- `src/styles.css` - Project-specific design tokens and responsive styles.
- `scripts/validate-content.mjs` - Validates required profile fields, roster integrity, Monday-to-Saturday schedules, and gallery files.
- `database.rules.json` - Firebase rules that keep the database root private and expose only validated writes to `/comments`.

### Data flow

1. Vite loads `index.html` and `src/main.js`.
2. `renderLandingContent()` reads `src/data/classProfile.js` and renders the page.
3. `initializeInteractions()` attaches page behavior and animation handlers.
4. `createCommentsReference()` reads `VITE_FIREBASE_*` values and connects to `/comments`.
5. `initializeComments()` subscribes to ordered comment snapshots and handles form submissions.
6. Firebase applies `database.rules.json` to every read and write.

## Project Structure

```text
.
├── index.html                 # Main HTML shell
├── public/
│   └── images/gallery/        # Class gallery images
├── src/
│   ├── main.js
│   ├── styles.css
│   ├── comments.js
│   ├── firebase.js
│   ├── interactions.js
│   ├── renderLanding.js
│   ├── status.js
│   └── data/
│       └── classProfile.js
├── scripts/
│   └── validate-content.mjs
├── database.rules.json
├── vite.config.js
├── package.json
└── package-lock.json
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite. The default is usually `http://localhost:5173`.

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run validate:content` | Validate class data and gallery assets |

Run content validation after changing `src/data/classProfile.js` or adding gallery entries:

```bash
npm run validate:content
npm run build
```

## Firebase Setup

Firebase is used only for the public comment board.

1. Create a Firebase project.
2. Enable **Realtime Database**.
3. Copy `.env.example` to `.env.local`.
4. Add the Firebase Web configuration values to `.env.local`.
5. Publish `database.rules.json` in the Firebase Console under **Realtime Database > Rules**.
6. Restart the Vite development server after changing environment variables.

Required variables:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Do not commit `.env.local`. Firebase Web configuration is visible to browser users; database access is controlled by Firebase security rules.

The rules in `database.rules.json`:

- Keep root reads and writes disabled.
- Allow public reads from `/comments`.
- Allow comments to be created but not modified or deleted by clients.
- Require `name`, `category`, `message`, and `createdAt`.
- Limit names to 40 characters and messages to 400 characters.
- Allow only `Pesan`, `Kesan`, or `Menfess` categories.
- Reject unknown fields and invalid timestamps.

## Updating Class Content

Edit `src/data/classProfile.js` to update:

- Class title and academic year
- Leadership and member names
- Monday-to-Saturday subjects and times
- Class values
- Gallery entries

Gallery images belong in `public/images/gallery/`, and gallery entries must use paths beginning with `/images/gallery/`.

## Deployment

Build the site with:

```bash
npm run build
```

Deploy the contents of `dist/` to a static host. The current Vite configuration uses `/` as the base path, so a host mounted at a subdirectory may require `base` to be changed in `vite.config.js`.

Before deployment:

1. Configure Firebase variables for the production environment.
2. Publish the database rules.
3. Run `npm run validate:content`.
4. Run `npm run build`.
5. Deploy the `dist/` directory.

## Contributors

Git history for this repository identifies the following contributors:

| Contributor |
| --- |
| Nathan |
| RinggaDev |
| muhammad-fattah-husein |

## License

No license file is currently included in this repository.
