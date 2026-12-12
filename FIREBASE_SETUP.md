# Firebase RSVP setup

The wedding page now sends RSVP submissions to the Firestore `rsvps` collection. The monitor page is available at `/monitor/` (locally, open `/monitor/index.html`).

## One-time Firebase Console setup

1. In **Build → Firestore Database**, create the database and choose its location.
2. In **Build → Authentication → Sign-in method**, enable **Email/Password**.
3. In **Authentication → Users**, add the email/password account that will sign in to `/monitor/`.
4. In **Firestore Database → Rules**, paste the contents of `firestore.rules`. Replace `SET_ADMIN_EMAIL_HERE` with the exact admin email, then publish the rules.
5. Add the deployed website domain under **Authentication → Settings → Authorized domains** if it is not already listed.

Guests can create validated RSVP records. Only the configured admin email can read the RSVP collection; edits and deletes are denied. Do not replace these rules with public read/write rules.

The Firebase web configuration is in `firebase-config.js`. Web app config is used by the client SDK; database access is controlled by the published Firestore rules.
