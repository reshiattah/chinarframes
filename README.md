# Chinar Frames

Websites, social pages, and cinematic content for Kashmiri local brands. Studio in Srinagar.

**Live:** https://chinarframes.vercel.app/

## Pages

| File | What it is |
|---|---|
| `index.html` | Home, case studies, quick quote |
| `pricing.html` | Website, social, and video packages plus an estimate calculator |
| `portfolio.html` | Work, filterable by websites vs social |
| `contact.html` | Project form. Package links pre-select the service and budget |
| `admin.html` | Private lead inbox. Not linked from the public site |

Old shop, services, about, bundle, and freebies URLs redirect in `vercel.json`.

## Stack

Vite, TypeScript, static HTML. Leads go to Web3Forms and, when Firebase env vars are set, to Firestore `service_bookings`.

## Run locally

```bash
git clone https://github.com/reshiattah/chinarframes.git
cd chinarframes
npm install
npm run dev
```

Open http://localhost:5173

Copy `.env.example` to `.env` and fill in the Firebase web config before expecting the admin lead list to load.

```bash
npm run build
```

## Admin

`/admin.html` is a browser-only login. It does not sign into Firebase, so Firestore will refuse the bookings list until a real Firebase Auth user exists and the panel signs in with it. Editing products or pages in the admin only changes that browser's localStorage. It does not change the live HTML.

Do not put the admin password in this README or in a commit message. The old password is already in git history. Treat it as public and change it.

## Firestore rules

`firestore.rules` limits public creates on `service_bookings` and `orders`. Deploy them from a machine that is logged into the Firebase project. Pushing this repo does not update Firebase by itself.

## Contact

- WhatsApp: +91 7006604612
- Instagram: [@chinar.frames](https://www.instagram.com/chinar.frames/)
- Srinagar, Kashmir
