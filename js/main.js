/* =========================================================
   Northfield Wellbeing Hub - main.js
   Plain JavaScript, no libraries. It does four small jobs:
     1. Opens and closes the menu on phones
     2. Remembers the "Bigger text" and "High contrast" settings
     3. Filters the events on the What's on page
     4. Checks the forms before they are "sent"
   The website still shows all its content if JavaScript is off.
   ========================================================= */


/* ---------- 1. Menu button (phones) ---------- */
const menuButton = document.querySelector(".menu-btn");
const nav = document.querySelector(".main-nav");

if (menuButton) {
  menuButton.addEventListener("click", function () {
    const isOpen = nav.classList.toggle("open");
    // Tell screen readers whether the menu is open or closed
    menuButton.setAttribute("aria-expanded", isOpen);
  });
}


/* ---------- 2. Reading settings ----------
   Each button adds or removes a class on the <html> tag.
   The CSS does the rest. localStorage saves the choice so it
   stays the same on every page. */
function setUpSetting(buttonId, className) {
  const button = document.getElementById(buttonId);
  const html = document.documentElement;

  // When the page loads, switch the setting on if it was saved
  if (localStorage.getItem(className) === "on") {
    html.classList.add(className);
    button.setAttribute("aria-pressed", "true");
  }

  button.addEventListener("click", function () {
    const isOn = html.classList.toggle(className);
    button.setAttribute("aria-pressed", isOn);
    localStorage.setItem(className, isOn ? "on" : "off");
  });
}

setUpSetting("big-text-btn", "big-text");
setUpSetting("contrast-btn", "high-contrast");


/* ---------- 3. Event filter (What's on page) ----------
   Every event has data-type="mind", "move" and so on.
   We hide the ones that don't match the chosen type. */
const eventFilter = document.getElementById("event-filter");

if (eventFilter) {
  eventFilter.addEventListener("change", function () {
    const chosen = eventFilter.value;
    const events = document.querySelectorAll("#event-list li");
    let shown = 0;

    events.forEach(function (event) {
      if (chosen === "all" || event.dataset.type === chosen) {
        event.hidden = false;
        shown = shown + 1;
      } else {
        event.hidden = true;
      }
    });

    // This message is read out by screen readers (role="status")
    document.getElementById("event-count").textContent = "Showing " + shown + " events";
  });
}


/* ---------- 4. Form checking ----------
   Any field or group of choices with a data-error attribute must be
   filled in. If something is missing we show a list of problems at
   the top, and a message next to each field. */
function checkForm(form) {
  const errors = [];

  // Remove old error messages first
  form.querySelectorAll(".error-msg").forEach(function (msg) { msg.remove(); });
  form.querySelectorAll(".has-error").forEach(function (box) { box.classList.remove("has-error"); });

  form.querySelectorAll("[data-error]").forEach(function (item) {
    let isEmpty;

    if (item.tagName === "FIELDSET") {
      // A group of radio buttons or tick boxes: is at least one ticked?
      isEmpty = item.querySelector("input:checked") === null;
    } else if (item.type === "checkbox") {
      isEmpty = !item.checked;
    } else {
      isEmpty = item.value.trim() === "";
    }

    // Simple email check: something@something.something
    const badEmail = item.type === "email" && !isEmpty && !item.value.includes("@");

    if (isEmpty || badEmail) {
      const message = badEmail ? "Enter an email address like name@example.com" : item.dataset.error;
      errors.push({ id: item.id, message: message });

      // Put the message just above the field
      const box = item.closest(".field") || item;
      box.classList.add("has-error");
      const msg = document.createElement("span");
      msg.className = "error-msg";
      msg.textContent = "Error: " + message;
      box.prepend(msg);
    }
  });

  return errors;
}

function showErrorSummary(form, errors) {
  const summary = form.querySelector(".error-summary");

  if (errors.length === 0) {
    summary.hidden = true;
    return;
  }

  // Build a list of links. Each link jumps to the field with the problem.
  let html = "<h2>There is a problem</h2><ul>";
  errors.forEach(function (error) {
    html += '<li><a href="#' + error.id + '">' + error.message + "</a></li>";
  });
  html += "</ul>";

  summary.innerHTML = html;
  summary.hidden = false;
  summary.focus(); // move the keyboard and screen reader to the problems
}

// Set this up for every form on the page that has class "checked-form"
document.querySelectorAll(".checked-form").forEach(function (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault(); // stop the page reloading - this is only a prototype

    const errors = checkForm(form);
    showErrorSummary(form, errors);

    if (errors.length === 0) {
      // Everything is filled in: hide the form and show the thank-you message
      form.hidden = true;
      const success = document.getElementById(form.dataset.success);
      success.hidden = false;
      success.focus();
    }
  });
});
