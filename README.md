# Employee training demo

A runnable demo by [aimgonna](https://aimgonna.com): turn existing documents into a training draft, manage courses, try employee lessons and quizzes, and review team progress.

[Try the hosted demo](https://aimgonna.com/outsourcing/onboarding/try) · [Run locally](#run-locally) · [Get the DIY prompt](https://aimgonna.com/outsourcing/onboarding#guide)

[![The guided walkthrough: review a training draft alongside its source documents, with step-by-step instructions on the left.](docs/images/walkthrough.jpg)](https://aimgonna.com/outsourcing/onboarding/try)

*An interactive workspace with a guided tour and desktop / phone previews. No signup or API keys required.*

## One connected workflow

```mermaid
flowchart LR
  A["Create training<br/>Sources, goals, outline, review"] --> B["Manage courses<br/>Edit and publish"]
  B --> C["Employee learning<br/>Lessons and quizzes"]
  C --> D["Team progress<br/>Completion and scores"]
```

Start with sample documents and save a reviewed draft into the course library. Publish it, try the employee experience, and see your learning activity reflected in **Team readiness**.

The walkthrough lets you jump to any screen. **Reset sample** restores the fictional starting data. Training drafts use prepared rules; **there is no live AI generation**.

## Inside the demo

Screenshots show fictional sample data. Select an image to view it at full size.

| Course management | Employee learning |
| --- | --- |
| [![Course library with published courses, drafts, and edit and preview actions.](docs/images/courses.jpg)](docs/images/courses.jpg) | [![An employee lesson with a course outline, progress indicator, and completion action.](docs/images/learning.jpg)](docs/images/learning.jpg) |
| Organize courses, edit content, and publish when ready. | Read focused lessons and pick up where you left off. |

| Quiz feedback | Team readiness |
| --- | --- |
| [![A scenario quiz showing the selected correct answer and an explanation.](docs/images/quiz.jpg)](docs/images/quiz.jpg) | [![The manager dashboard with completion and quiz score summaries and readiness filters.](docs/images/team-readiness.jpg)](docs/images/team-readiness.jpg) |
| Practice a real situation and understand each answer. | Review completion and scores to find who needs support. |

## Run locally

Use Node.js **22.18 or newer** and npm. No API keys or environment variables are required.

```sh
git clone https://github.com/Aimgonna/employee-training-demo.git
cd employee-training-demo
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

- `/` — guided walkthrough with desktop and phone previews.
- `/preview` — the training workspace on its own.
- `/preview#/courses`, `/preview#/learn`, `/preview#/team` — direct links to course management, employee learning, and team progress.

If port 3000 is in use: `npm run dev -- --port 3102`.

## How the demo works

This is a frontend demonstration, not a production learning management system. Drafts come from prepared, source-based rules; there is **no live AI generation**. The company, people, policies, and courses are fictional. Real document uploads, authentication, employee assignments, and a shared backend are not implemented.

Course edits and learning progress are stored in this browser's `localStorage`. Drafts and navigation use `sessionStorage`. Data is not shared between browsers or devices. Clearing browser storage or resetting the sample removes your local changes.

The source includes no analytics, inquiry delivery, or remote AI calls. The fonts are fetched by Next.js during development/build and served by the app; npm installation and the initial font build require network access.

## Change it for your workflow

| Change | Start here |
| --- | --- |
| Sample documents, supported goals, and draft rules | `lib/onboarding/model.ts` |
| Blank and sample AI prompts | `lib/onboarding/prompts.ts` |
| Seed courses and course templates | `lib/onboarding/workspace/courses.ts` |
| Sample people and locations | `lib/onboarding/workspace/team.ts` |
| Walkthrough groups and instructions | `lib/onboarding/walkthrough.ts` |
| Course creation interface | `components/Demos/OnboardingDemo.tsx` |
| Course management, player, and manager screens | `components/Demos/CourseWorkspace/` |
| Training app colors and typography | `components/Demos/_training-tokens.scss` |

The app uses Next.js, React, TypeScript, and Sass. `components/Demos/OnboardingWalkthrough.tsx` hosts `/preview` in an iframe; the two communicate through origin-checked messages. If you add a real AI service, keep credentials on your server and replace the prepared draft generation with your own backend.

## Checks and production build

```sh
npm test
npm run lint
npm run build
npm start
```

The tests cover source/goal consistency, saved course data, learning progress, and walkthrough navigation. `npm start` serves the production build on port 3000.

## License

[MIT](LICENSE). You can use, modify, and redistribute the demo, including commercially, while keeping the copyright and license notice.

Need this connected to your company's documents and tools? [Build it with aimgonna](https://aimgonna.com/outsourcing/onboarding#inquiry).
