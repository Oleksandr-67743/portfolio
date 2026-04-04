import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDNIcpb6sWx_7WPUji9fF1rDHDGtB4-z-M",
  authDomain: "uni-tasks-f6b11.firebaseapp.com",
  projectId: "uni-tasks-f6b11",
  storageBucket: "uni-tasks-f6b11.firebasestorage.app",
  messagingSenderId: "121252499817",
  appId: "1:121252499817:web:04c5cf69b1abb5e6356df8",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function showNotification(msg, isError = false) {
  const container = document.getElementById("notification-container");
  if (!container) return;
  container.textContent = msg;
  container.style.backgroundColor = isError ? "#d32f2f" : "#388e3c";
  container.style.display = "block";
  setTimeout(() => {
    container.style.display = "none";
  }, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
  const themeBtn = document.getElementById("theme-btn");
  const themeStyle = document.getElementById("theme-style");

  if (themeBtn && themeStyle) {
    themeBtn.addEventListener("click", () => {
      if (themeStyle.getAttribute("href") === "./green.css") {
        themeStyle.setAttribute("href", "./red.css");
        themeBtn.textContent = "Change theme to green";
      } else {
        themeStyle.setAttribute("href", "./green.css");
        themeBtn.textContent = "Change theme to red";
      }
    });
  }

  const toggleExperienceBtn = document.getElementById("toggle-experience-btn");
  const experienceSection = document.getElementById("experience-section");

  if (toggleExperienceBtn && experienceSection) {
    toggleExperienceBtn.addEventListener("click", () => {
      if (experienceSection.style.display === "none") {
        experienceSection.style.display = "";
        toggleExperienceBtn.textContent = 'Hide "Experience"';
      } else {
        experienceSection.style.display = "none";
        toggleExperienceBtn.textContent = 'Show "Experience"';
      }
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) contactForm.addEventListener("submit", validateForm);

  const notesForm = document.getElementById("notes-form");
  if (notesForm) notesForm.addEventListener("submit", addNoteFromForm);

  loadCVData();
  loadNotes();
});

async function loadCVData() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    document.getElementById("profile-image").src = data.profile.image;
    document.getElementById("profile-name").textContent = data.profile.name;
    document.getElementById("profile-role").textContent = data.profile.role;

    const contactHtml = `
      Email: <a href="mailto:${data.contact.email}">${data.contact.email}</a><br />
      GitHub: <a href="${data.contact.github.url}">${data.contact.github.name}</a><br />
      LinkedIn: <a href="${data.contact.linkedin.url}">${data.contact.linkedin.name}</a><br />
      Telegram: <a href="${data.contact.telegram.url}">${data.contact.telegram.name}</a><br />
      X: <a href="${data.contact.x.url}">${data.contact.x.name}</a>
    `;
    document.getElementById("contact-details").innerHTML = contactHtml;

    const skillsHtml = Object.entries(data.skills)
      .map(([category, items]) => `${category}: ${items}`)
      .join("<br />");
    document.getElementById("skills-details").innerHTML = skillsHtml;

    const experienceHtml = data.experience
      .map(
        (exp) =>
          `<strong>${exp.company}</strong> (${exp.period})<br />${exp.description}`,
      )
      .join("<br /><br />");
    document.getElementById("experience-details").innerHTML = experienceHtml;

    document.getElementById("education-details").textContent = data.education;

    const languagesHtml = Object.entries(data.languages)
      .map(([lang, level]) => `${lang}: ${level}`)
      .join("<br />");
    document.getElementById("languages-details").innerHTML = languagesHtml;
  } catch (error) {
    console.error("Failed to load CV data:", error);
  }
}

const noDigitsRegex = /^[^0-9]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const showError = (element, msg) => {
  element.textContent = msg;
  element.style.display = "block";
};

async function validateForm(event) {
  event.preventDefault();

  const firstName = document.getElementById("first-name").value.trim();
  const lastName = document.getElementById("last-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  const errorFirstName = document.getElementById("error-first-name");
  const errorLastName = document.getElementById("error-last-name");
  const errorEmail = document.getElementById("error-email");
  const errorMessage = document.getElementById("error-message");

  let isValid = true;
  const resetError = (el) => {
    el.textContent = "";
    el.style.display = "none";
  };

  resetError(errorFirstName);
  resetError(errorLastName);
  resetError(errorEmail);
  resetError(errorMessage);

  if (!firstName) {
    showError(errorFirstName, "First name is required.");
    isValid = false;
  } else if (!noDigitsRegex.test(firstName)) {
    showError(errorFirstName, "First name must not contain digits.");
    isValid = false;
  }

  if (!lastName) {
    showError(errorLastName, "Last name is required.");
    isValid = false;
  } else if (!noDigitsRegex.test(lastName)) {
    showError(errorLastName, "Last name must not contain digits.");
    isValid = false;
  }

  if (!email) {
    showError(errorEmail, "Email is required.");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    showError(errorEmail, "Please enter a valid email address.");
    isValid = false;
  }

  if (!message) {
    showError(errorMessage, "Message is required.");
    isValid = false;
  }

  if (isValid) {
    try {
      showNotification("Saving message...");
      await addDoc(collection(db, "contacts"), {
        firstName,
        lastName,
        email,
        message,
        createdAt: new Date().toISOString(),
      });
      showNotification("Message sent successfully!");
      document.getElementById("contact-form").reset();
    } catch (e) {
      console.error("Error adding document: ", e);
      showNotification("Failed to send message: " + e.message, true);
    }
  }
}

function loadNotes() {
  const notesStr = localStorage.getItem("@OA_NOTES/Zad-7");
  const notes = notesStr ? JSON.parse(notesStr) : [];
  const notesList = document.getElementById("notes-list");

  if (!notesList) return;

  if (notes.length === 0) {
    notesList.innerHTML = "<p>No notes saved yet.</p>";
    return;
  }

  notesList.innerHTML = notes
    .map(
      (note, index) => `
    <div style="border-bottom: 1px solid #ccc; padding-bottom: 10px; margin-bottom: 10px;">
      <h4 style="margin: 0 0 5px 0;">${note.title}</h4>
      <p style="margin: 0; white-space: pre-wrap;">${note.body}</p>
      <button type="button" onclick="deleteNote(${index})" style="margin-top: 5px; font-size: 12px; padding: 4px 8px; background-color: #d32f2f;">Delete</button>
    </div>
  `,
    )
    .join("");
}

function addNoteFromForm(event) {
  event.preventDefault();

  const titleInput = document.getElementById("note-title");
  const bodyInput = document.getElementById("note-body");
  const errorTitle = document.getElementById("error-note-title");
  const errorBody = document.getElementById("error-note-body");

  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  let isValidLocal = true;
  errorTitle.style.display = "none";
  errorBody.style.display = "none";

  if (!title) {
    errorTitle.textContent = "Title is required.";
    errorTitle.style.display = "block";
    isValidLocal = false;
  }

  if (!body) {
    errorBody.textContent = "Note content is required.";
    errorBody.style.display = "block";
    isValidLocal = false;
  }

  if (isValidLocal) {
    const notesStr = localStorage.getItem("@OA_NOTES/Zad-7");
    const notes = notesStr ? JSON.parse(notesStr) : [];

    notes.push({ title, body, date: new Date().toISOString() });
    localStorage.setItem("@OA_NOTES/Zad-7", JSON.stringify(notes));

    document.getElementById("notes-form").reset();
    loadNotes();
  }
}

window.deleteNote = function (index) {
  const notesStr = localStorage.getItem("@OA_NOTES/Zad-7");
  if (notesStr) {
    const notes = JSON.parse(notesStr);
    notes.splice(index, 1);
    localStorage.setItem("@OA_NOTES/Zad-7", JSON.stringify(notes));
    loadNotes();
  }
};
