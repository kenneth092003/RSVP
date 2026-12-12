import { db } from "./firebase-config.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const form = document.getElementById("rsvp-form");
const status = document.getElementById("rsvp-status");
const submit = form?.querySelector("button[type=submit]");

form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const values = new FormData(form);
  submit.disabled = true;
  status.textContent = "Sending your RSVP…";

  try {
    await addDoc(collection(db, "rsvps"), {
      name: String(values.get("name") || "").trim(),
      email: String(values.get("email") || "").trim(),
      attending: String(values.get("attending") || ""),
      no_plus_one: values.get("no_plus_one") === "Understood",
      message: String(values.get("message") || "").trim(),
      createdAt: serverTimestamp()
    });
    form.reset();
    status.textContent = "Thank you! Your RSVP has been received.";
  } catch (error) {
    console.error("RSVP submission failed", error);
    status.textContent = "We couldn't send your RSVP. Please try again in a moment.";
  } finally {
    submit.disabled = false;
  }
});
