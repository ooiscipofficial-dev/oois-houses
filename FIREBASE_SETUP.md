# Firebase Setup

This site is ready for either one shared Firebase project or four separate Firebase projects.

## Option A: One Firebase project, four database branches

Use this when you want one dashboard and one Firebase project.

1. Create or open a Firebase project.
2. Enable Realtime Database.
3. Enable Authentication, then add an Email/Password admin user.
4. Put the Firebase web app config in `DEFAULT_FIREBASE_CONFIG` inside `firebase-init.js`.
5. Leave `HOUSE_FIREBASE_CONFIGS` values as `null`.
6. Deploy rules and hosting:

```bash
firebase deploy --only database,hosting
```

The data will be stored at:

```text
houses/leo
houses/taurus
houses/aquarius
houses/aries
```

## Option B: Four separate Firebase projects

Use this when each house should have fully separate Firebase management.

1. Create four Firebase projects.
2. Enable Realtime Database and Email/Password Authentication in each project.
3. Create an admin user in each project. You can reuse the same email/password if you want one login.
4. Replace each `null` in `HOUSE_FIREBASE_CONFIGS` inside `firebase-init.js` with that house's Firebase web app config.
5. Deploy each house site to the matching Firebase project if you want completely separate hosting.

The same files work for all four houses:

```text
leo.html
taurus.html
aquarius.html
aries.html
admin.html?house=leo
admin.html?house=taurus
admin.html?house=aquarius
admin.html?house=aries
```

## Admin login

The admin page supports Firebase Auth email/password. During setup only, it also accepts the fallback password in `firebase-init.js`.

Before launch:

1. Change `SETUP_ADMIN_PASSWORD`.
2. Create Firebase Auth admin users.
3. Keep `database.rules.json` deployed so public pages can read but only authenticated admins can write.
