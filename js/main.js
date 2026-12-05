/* =========================================================
   Northfield Wellbeing Hub - main.js
   Plain JavaScript, no libraries. It does six small jobs:
     1. Opens and closes the menu on phones
     2. Remembers the "Bigger text" and "High contrast" settings
     3. Filters the events on the What's on page
     4. Checks the forms before they are "sent"
     5. Shows the events on the Calendar page
     6. Splits the booking form into 5 steps
   The website still shows its content if JavaScript is off.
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

    if (isOn) {
      localStorage.setItem(className, "on");
    } else {
      localStorage.setItem(className, "off");
    }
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
    const cards = document.querySelectorAll("#event-list li");
    let shown = 0;

    cards.forEach(function (card) {
      if (chosen === "all" || card.dataset.type === chosen) {
        card.hidden = false;
        shown = shown + 1;
      } else {
        card.hidden = true;
      }
    });

    // This message is read out by screen readers (role="status")
    if (shown === 1) {
      document.getElementById("event-count").textContent = "Showing 1 event";
    } else {
      document.getElementById("event-count").textContent = "Showing " + shown + " events";
    }
  });
}


/* ---------- 4. Form checking ----------
   Any field or group of choices with a data-error attribute must be
   filled in. If something is missing we show a list of problems at
   the top, and a message next to each field.
   Email boxes are always checked for an @, even optional ones.
   "area" can be a whole form, or one step of the booking form. */
function checkForm(area) {
  const errors = [];

  // Remove old error messages first
  area.querySelectorAll(".error-msg").forEach(function (msg) {
    msg.remove();
  });
  area.querySelectorAll(".has-error").forEach(function (box) {
    box.classList.remove("has-error");
  });

  area.querySelectorAll("[data-error], input[type='email']").forEach(function (item) {
    let isEmpty;

    if (item.tagName === "FIELDSET") {
      // A group of radio buttons or tick boxes: is at least one ticked?
      isEmpty = item.querySelector("input:checked") === null;
    } else if (item.type === "checkbox") {
      isEmpty = !item.checked;
    } else {
      isEmpty = item.value.trim() === "";
    }

    // A field with no data-error is optional, so empty is fine
    if (!item.dataset.error) {
      isEmpty = false;
    }

    // Simple email check: does it have an @ in it?
    let message = item.dataset.error;
    let badEmail = false;
    if (item.type === "email" && item.value.trim() !== "" && !item.value.includes("@")) {
      badEmail = true;
      message = "Enter an email address like name@example.com";
    }

    if (isEmpty || badEmail) {
      // The error link jumps to this id. For a group of radio buttons,
      // jump to the first radio button so the keyboard lands on it.
      let jumpTo = item.id;
      if (item.tagName === "FIELDSET") {
        jumpTo = item.querySelector("input").id;
      }
      errors.push({ id: jumpTo, message: message });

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
// (the Talk to us page)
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


/* ---------- The list of events ----------
   Used by the Calendar page and the Book a place page.
   To add an event, add one line here.
   day: 0 = Sunday, 1 = Monday, 2 = Tuesday ... 6 = Saturday
   everyOther: true means it only runs every second week */
const allEvents = [
  { name: "Mindful Mondays (online)", day: 1, time: "6pm to 7pm", place: "Online", type: "mind" },
  { name: "Cook on a budget workshop", day: 2, time: "11am to 12:30pm", place: "RSS Hub, 12 Market Street", type: "money", everyOther: true },
  { name: "Beginners' running group", day: 2, time: "6:30pm to 7:30pm", place: "Riverside Park", type: "move" },
  { name: "Health Walk: riverside loop", day: 3, time: "10:30am to 11:30am", place: "Riverside Park café", type: "move" },
  { name: "Parenting Plus: managing big feelings", day: 3, time: "12:30pm to 2:30pm", place: "RSS Hub, 12 Market Street", type: "family" },
  { name: "Digital Buddies: get online with confidence", day: 4, time: "1pm to 3pm", place: "Northfield Library", type: "older" },
  { name: "Sleep better workshop", day: 4, time: "6pm to 7:30pm", place: "RSS Hub, 12 Market Street", type: "mind", everyOther: true },
  { name: "Seated exercise class", day: 5, time: "11am to 12pm", place: "St Anne's Community Centre", type: "move" },
  { name: "Saturday Health Walk", day: 6, time: "10am to 11am", place: "Riverside Park café", type: "move" }
];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const monthNames = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];


/* ---------- Small helpers for dates ---------- */

// Turns a date into text like "2026-12-08", so dates are easy to compare
// and to put in links.
function dateToText(date) {
  let month = date.getMonth() + 1;   // getMonth() counts January as 0
  let day = date.getDate();
  if (month < 10) { month = "0" + month; }
  if (day < 10) { day = "0" + day; }
  return date.getFullYear() + "-" + month + "-" + day;
}

// Turns text like "2026-12-08" back into a date
function textToDate(text) {
  const parts = text.split("-");
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

// Turns a date into words like "Tuesday 8 December 2026"
function niceDate(date) {
  return dayNames[date.getDay()] + " " + date.getDate() + " " +
    monthNames[date.getMonth()] + " " + date.getFullYear();
}

// Today's date at midnight (with no hours or minutes)
function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// Does this event happen on this date? Gives true or false.
function eventIsOn(event, date) {
  if (date.getDay() !== event.day) {
    return false;
  }
  if (event.everyOther) {
    // Count the weeks since Monday 5 January 2026.
    // The event runs in weeks 0, 2, 4, 6 and so on.
    const firstWeek = new Date(2026, 0, 5);
    const oneWeek = 7 * 24 * 60 * 60 * 1000;   // one week in milliseconds
    const weeks = Math.floor((date - firstWeek) / oneWeek);
    return weeks % 2 === 0;
  }
  return true;
}

// Gives the numbers of the events that happen on one date
function eventsOnDate(date) {
  const list = [];
  allEvents.forEach(function (event, number) {
    if (eventIsOn(event, date)) {
      list.push(number);
    }
  });
  return list;
}


// Fills a table body with the days of one month, in rows of 7 (Monday first).
// For each day it calls makeDay(date), which gives back what goes in that box.
// Used by the Calendar page and by the drop-down calendar on the Book a place page.
function fillMonth(tableBody, year, month, makeDay) {
  tableBody.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Our weeks start on Monday. Work out how many empty boxes come first.
  // (getDay() gives 0 for Sunday, 1 for Monday...)
  let emptyBoxes = firstDay.getDay() - 1;
  if (emptyBoxes < 0) { emptyBoxes = 6; }   // Sunday goes at the end

  let row = document.createElement("tr");

  for (let i = 0; i < emptyBoxes; i++) {
    row.appendChild(document.createElement("td"));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("td");
    cell.appendChild(makeDay(new Date(year, month, day)));
    row.appendChild(cell);

    // After Sunday, start a new row
    if (row.children.length === 7) {
      tableBody.appendChild(row);
      row = document.createElement("tr");
    }
  }

  // Fill the last row with empty boxes
  if (row.children.length > 0) {
    while (row.children.length < 7) {
      row.appendChild(document.createElement("td"));
    }
    tableBody.appendChild(row);
  }
}


/* ---------- 5. Calendar page ---------- */
const calendarDays = document.getElementById("calendar-days");

if (calendarDays) {
  const today = getToday();
  let shownMonth = today.getMonth();   // the month on screen (0 to 11)
  let shownYear = today.getFullYear();

  // Draws the whole month
  function drawCalendar() {
    document.getElementById("month-title").textContent = monthNames[shownMonth] + " " + shownYear;
    fillMonth(calendarDays, shownYear, shownMonth, makeDayButton);
  }

  // Makes the button for one day
  function makeDayButton(date) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day-btn";
    button.dataset.date = dateToText(date);

    if (date < today) {
      button.classList.add("past");
    }
    if (dateToText(date) === dateToText(today)) {
      button.classList.add("today");
    }

    const todaysEvents = eventsOnDate(date);

    // The day number, then the month and day name for screen readers only.
    // A screen reader says e.g. "8 December, Tuesday. Cook on a budget workshop"
    let html = '<span class="day-number">' + date.getDate() + "</span>" +
      '<span class="visually-hidden"> ' + monthNames[date.getMonth()] + ", " + dayNames[date.getDay()] + ".</span>";

    // A coloured label for each event
    todaysEvents.forEach(function (number) {
      const event = allEvents[number];
      html += '<span class="cal-event ' + event.type + '">' + event.name + "</span>";
    });

    if (todaysEvents.length === 0) {
      html += '<span class="visually-hidden">No events</span>';
    }
    button.innerHTML = html;

    button.addEventListener("click", function () {
      showDay(date);
    });

    return button;
  }

  // Shows the events for one day under the calendar
  function showDay(date) {
    // Highlight the day that was clicked
    document.querySelectorAll(".day-btn").forEach(function (button) {
      button.classList.toggle("selected", button.dataset.date === dateToText(date));
    });

    document.getElementById("day-title").textContent = niceDate(date);
    const list = document.getElementById("day-list");
    list.innerHTML = "";

    const todaysEvents = eventsOnDate(date);

    if (todaysEvents.length === 0) {
      list.innerHTML = "<li>No events on this day.</li>";
    }

    todaysEvents.forEach(function (number) {
      const event = allEvents[number];
      const item = document.createElement("li");
      item.className = event.type;   // gives it the right paper colour

      let html = "<p><strong>" + event.name + "</strong></p>" +
        "<p>" + event.time + "</p>" +
        "<p>" + event.place + "</p>";

      if (date > today) {
        // The link tells the booking page which event and date to fill in
        html += '<a class="btn" href="book.html?event=' + number + "&date=" + dateToText(date) + '">' +
          "Book this date" + '<span class="visually-hidden"> for ' + event.name + "</span></a>";
      } else {
        html += "<p><em>You can no longer book this date.</em></p>";
      }

      item.innerHTML = html;
      list.appendChild(item);
    });

    document.getElementById("day-panel").focus();
  }

  document.getElementById("prev-month").addEventListener("click", function () {
    shownMonth = shownMonth - 1;
    if (shownMonth < 0) {      // before January, go back to December last year
      shownMonth = 11;
      shownYear = shownYear - 1;
    }
    drawCalendar();
  });

  document.getElementById("next-month").addEventListener("click", function () {
    shownMonth = shownMonth + 1;
    if (shownMonth > 11) {     // after December, go to January next year
      shownMonth = 0;
      shownYear = shownYear + 1;
    }
    drawCalendar();
  });

  drawCalendar();
}


/* ---------- 6. Booking in 5 steps (Book a place page) ----------
   All 5 steps are in the HTML. We show one at a time and hide the rest. */
const bookingForm = document.getElementById("booking-form");

if (bookingForm) {
  const totalSteps = 5;
  let currentStep = 1;

  const eventSelect = document.getElementById("event");
  const backButton = document.getElementById("back-btn");
  const nextButton = document.getElementById("next-btn");

  // A link from the calendar looks like book.html?event=1&date=2026-12-08
  // URLSearchParams lets us read the parts after the "?"
  const linkInfo = new URLSearchParams(window.location.search);
  let chosenDate = linkInfo.get("date");

  // Put every event in the drop-down list
  allEvents.forEach(function (event, number) {
    const option = document.createElement("option");
    option.value = number;
    option.textContent = event.name + " (" + dayNames[event.day] + ", " + event.time + ")";
    eventSelect.appendChild(option);
  });

  // If the link said which event, choose it for the user
  if (allEvents[linkInfo.get("event")]) {
    eventSelect.value = linkInfo.get("event");
  }

  // If the user picks a different event, the old date no longer fits
  eventSelect.addEventListener("change", function () {
    chosenDate = null;
  });


  /* ----- Step 2: the drop-down calendar ----- */
  const dateButton = document.getElementById("date-btn");
  const datePopup = document.getElementById("date-popup");
  let popupMonth;   // the month showing in the drop-down (0 to 11)
  let popupYear;

  // Can this event be booked on this date? (It must be after today.)
  function canBook(event, date) {
    return date > getToday() && eventIsOn(event, date);
  }

  // Gets step 2 ready each time we arrive on it
  function setUpDateStep() {
    const event = allEvents[eventSelect.value];
    document.getElementById("date-event-name").textContent = event.name;

    // Only keep a date that fits this event
    if (chosenDate && !canBook(event, textToDate(chosenDate))) {
      chosenDate = null;
    }

    let startDate;
    if (chosenDate) {
      // Show the chosen date on the button
      dateButton.value = chosenDate;
      dateButton.textContent = niceDate(textToDate(chosenDate)) + ", " + event.time;
      startDate = textToDate(chosenDate);
    } else {
      dateButton.value = "";
      dateButton.textContent = "Choose a date";
      // Open the calendar on the month of the next date you can book
      startDate = getToday();
      while (!canBook(event, startDate)) {
        startDate.setDate(startDate.getDate() + 1);
      }
    }

    popupMonth = startDate.getMonth();
    popupYear = startDate.getFullYear();
    closePopup();
  }

  // Draws the days in the drop-down calendar
  function drawPopup() {
    const event = allEvents[eventSelect.value];
    const today = getToday();
    document.getElementById("popup-month").textContent = monthNames[popupMonth] + " " + popupYear;

    // You can't go back to months that have gone
    document.getElementById("popup-prev").disabled =
      (popupYear === today.getFullYear() && popupMonth === today.getMonth());

    fillMonth(document.getElementById("popup-days"), popupYear, popupMonth, function (date) {
      // Dates you can book are buttons with a highlight
      if (canBook(event, date)) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pick-day";
        button.textContent = date.getDate();
        button.setAttribute("aria-label", niceDate(date) + ", available");

        if (dateToText(date) === dateButton.value) {
          button.classList.add("selected");
          button.setAttribute("aria-pressed", "true");
        }

        button.addEventListener("click", function () {
          pickDate(date);
        });
        return button;
      }

      // Other dates are plain grey numbers
      const number = document.createElement("span");
      number.className = "no-day";
      number.textContent = date.getDate();
      return number;
    });
  }

  // Runs when a highlighted date is clicked
  function pickDate(date) {
    const event = allEvents[eventSelect.value];
    chosenDate = dateToText(date);
    dateButton.value = chosenDate;
    dateButton.textContent = niceDate(date) + ", " + event.time;
    closePopup();
    dateButton.focus();
  }

  function openPopup() {
    drawPopup();
    datePopup.hidden = false;
    dateButton.setAttribute("aria-expanded", "true");

    // Move the keyboard to the chosen date, or the first date you can book
    const firstChoice = datePopup.querySelector(".pick-day.selected") || datePopup.querySelector(".pick-day");
    if (firstChoice) {
      firstChoice.focus();
    }
  }

  function closePopup() {
    datePopup.hidden = true;
    dateButton.setAttribute("aria-expanded", "false");
  }

  // The date button opens and closes the calendar
  dateButton.addEventListener("click", function () {
    if (datePopup.hidden) {
      openPopup();
    } else {
      closePopup();
    }
  });

  // The Escape key closes the calendar
  datePopup.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closePopup();
      dateButton.focus();
    }
  });

  document.getElementById("popup-prev").addEventListener("click", function () {
    popupMonth = popupMonth - 1;
    if (popupMonth < 0) {
      popupMonth = 11;
      popupYear = popupYear - 1;
    }
    drawPopup();
  });

  document.getElementById("popup-next").addEventListener("click", function () {
    popupMonth = popupMonth + 1;
    if (popupMonth > 11) {
      popupMonth = 0;
      popupYear = popupYear + 1;
    }
    drawPopup();
  });


  /* ----- Step 5: the "Check your booking" list ----- */
  function makeCheckList() {
    const event = allEvents[eventSelect.value];
    const email = document.getElementById("email").value.trim();

    // Collect the ticked "extra help" boxes
    const helpList = [];
    document.querySelectorAll("#step-4 input[id^='help-']:checked").forEach(function (box) {
      helpList.push(box.nextElementSibling.textContent);   // the text of its label
    });

    // Each row is: [question, answer, which step to go back to]
    const rows = [
      ["Event", event.name + ", " + event.place, 1],
      ["Date", niceDate(textToDate(chosenDate)) + ", " + event.time, 2],
      ["Name", document.getElementById("name").value.trim(), 3],
      ["Phone", document.getElementById("phone").value.trim(), 3],
      ["Email", email || "Not given", 3],
      ["Extra help", helpList.join(", ") || "None", 4]
    ];

    const checkList = document.getElementById("check-list");
    checkList.innerHTML = "";

    rows.forEach(function (row) {
      const div = document.createElement("div");
      div.innerHTML = "<dt></dt><dd></dd>" +
        '<dd><button type="button" class="link-btn">Change<span class="visually-hidden"> ' +
        row[0].toLowerCase() + "</span></button></dd>";

      // We use textContent for what the user typed, so it is shown as plain text
      div.querySelector("dt").textContent = row[0];
      div.querySelector("dd").textContent = row[1];

      div.querySelector("button").addEventListener("click", function () {
        goToStep(row[2]);
        document.querySelector("#step-" + currentStep + " h2").focus();
      });

      checkList.appendChild(div);
    });
  }


  /* ----- Moving between steps ----- */

  // Shows one step and hides the others
  function goToStep(stepNumber) {
    currentStep = stepNumber;

    for (let i = 1; i <= totalSteps; i++) {
      document.getElementById("step-" + i).hidden = (i !== stepNumber);
    }

    // Update the progress bar
    document.querySelectorAll("#progress li").forEach(function (item, i) {
      item.classList.toggle("done", i + 1 < stepNumber);
      if (i + 1 === stepNumber) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    // No Back button on step 1. A different word on the last step.
    backButton.hidden = (stepNumber === 1);
    if (stepNumber === totalSteps) {
      nextButton.textContent = "Confirm booking";
    } else {
      nextButton.textContent = "Continue";
    }

    if (stepNumber === 2) { setUpDateStep(); }
    if (stepNumber === 5) { makeCheckList(); }
  }

  // The Continue button is the form's submit button, so pressing Enter works too
  bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();

    // Only check the step on screen
    const step = document.getElementById("step-" + currentStep);
    const errors = checkForm(step);
    showErrorSummary(bookingForm, errors);
    if (errors.length > 0) {
      return;   // stop here until the problems are fixed
    }

    if (currentStep < totalSteps) {
      goToStep(currentStep + 1);
      // Move the keyboard and screen reader to the new heading
      document.querySelector("#step-" + currentStep + " h2").focus();
    } else {
      // Last step: show the thank-you message
      const event = allEvents[eventSelect.value];
      document.getElementById("done-text").textContent = "Thank you. You are booked on " +
        event.name + " on " + niceDate(textToDate(chosenDate)) + ", " + event.time + ".";
      bookingForm.hidden = true;
      document.getElementById("progress").hidden = true;
      const success = document.getElementById("booking-done");
      success.hidden = false;
      success.focus();
    }
  });

  backButton.addEventListener("click", function () {
    showErrorSummary(bookingForm, []);   // hide old problems
    goToStep(currentStep - 1);
    document.querySelector("#step-" + currentStep + " h2").focus();
  });

  goToStep(1);
}
