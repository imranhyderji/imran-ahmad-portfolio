
import { db, anonymousLogin } from "./firebase.js";

import {
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("visitorName").value.trim();
    const email = document.getElementById("visitorEmail").value.trim();
    const message = document.getElementById("visitorMessage").value.trim();

    const submitButton = contactForm.querySelector('button[type="submit"]');

    if (!name || !email || !message) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      await anonymousLogin();

      await addDoc(collection(db, "messages"), {
        name: name,
        email: email,
        message: message,
        createdAt: serverTimestamp()
      });

      await window.emailjs.send(
        "service_ovfqjj8",
        "template_afydlyv",
        {
          name: name,
          email: email,
          message: message
        },
        {
          publicKey: "Cy3l3K7HB3ctxL2S3"
        }
      );

      alert("By Imran (Thank you🙂): Message sent successfully!");
      contactForm.reset();

    } catch (error) {
      console.error("Contact Form Error:", error);
      alert("Error: " + error.message);

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Me ↗";
    }
  });
}
