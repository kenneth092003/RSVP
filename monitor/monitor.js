import { auth, db } from "../firebase-config.js";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { collection, getDocs, query } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
const loginForm = $("login-form");
const loginStatus = $("login-status");
const dashboard = $("dashboard");
let activeUser = null;

function showGuest(record) {
  const article = document.createElement("article");
  article.className = "guest";
  const name = document.createElement("h3");
  name.textContent = record.name || "Guest";
  article.append(name);
  const answer = document.createElement("p");
  answer.className = "answer";
  answer.textContent = record.attending || "No response";
  article.append(answer);
  const email = document.createElement("p");
  email.textContent = record.email || "";
  article.append(email);
  if (record.message) {
    const note = document.createElement("p");
    note.textContent = record.message;
    article.append(note);
  }
  if (record.createdAt?.toDate) {
    const date = document.createElement("p");
    date.textContent = "Received " + record.createdAt.toDate().toLocaleString();
    article.append(date);
  }
  return article;
}

async function loadRsvps() {
  if (!activeUser) return;
  const list = $("rsvp-list");
  const summary = $("summary");
  list.replaceChildren();
  summary.textContent = "Loading guest replies…";
  try {
    const rsvpQuery = query(collection(db, "rsvps"));
    const snapshot = await getDocs(rsvpQuery);
    const guests = snapshot.docs
      .map(doc => doc.data())
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    let attending = 0, declining = 0;
    guests.forEach(guest => {
      if (guest.attending === "Joyfully accepts") attending++;
      if (guest.attending === "Regretfully declines") declining++;
      list.append(showGuest(guest));
    });
    summary.textContent = `${guests.length} replies · ${attending} attending · ${declining} declining`;
    if (!guests.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "No RSVP replies yet.";
      list.append(empty);
    }
  } catch (error) {
    console.error("Could not load RSVPs", error);
    summary.textContent = `Couldn't load replies (${error.code || "unknown error"}). Check that the published Firestore rule email exactly matches this signed-in account.`;
  }
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("login-button");
  button.disabled = true;
  loginStatus.textContent = "Signing in…";
  try {
    await signInWithEmailAndPassword(auth, $("admin-email").value.trim(), $("admin-password").value);
  } catch (error) {
    console.error("Monitor sign-in failed", error);
    const messages = {
      "auth/unauthorized-domain": "This Vercel domain is not authorized in Firebase Authentication. Add rsvp-navy-nine.vercel.app under Authentication → Settings → Authorized domains.",
      "auth/invalid-credential": "The email or password is incorrect. If you changed the password, use the new one.",
      "auth/invalid-email": "Check the email address and try again.",
      "auth/user-disabled": "This Firebase Authentication account is disabled.",
      "auth/too-many-requests": "Too many sign-in attempts. Wait a bit, then try again.",
      "auth/network-request-failed": "Network error. Check your connection and try again."
    };
    loginStatus.textContent = messages[error.code] || `Sign-in failed (${error.code || "unknown error"}). Check the Firebase Authentication account and try again.`;
  } finally {
    button.disabled = false;
  }
});

onAuthStateChanged(auth, user => {
  activeUser = user;
  if (user) {
    loginForm.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loginStatus.textContent = "";
    loadRsvps();
  } else {
    dashboard.classList.add("hidden");
    loginForm.classList.remove("hidden");
  }
});

$("refresh-button").addEventListener("click", loadRsvps);
$("logout-button").addEventListener("click", () => signOut(auth));
