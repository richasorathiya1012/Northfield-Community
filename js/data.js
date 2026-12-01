/* Prototype content for the Northfield Community Wellbeing Hub.
   All organisations, people, phone numbers and addresses are fictional.
   (01632 960xxx numbers are reserved by Ofcom for fiction.) */

window.HUB = window.HUB || {};

HUB.categories = {
  mental: { name: "Mental health and wellbeing", short: "Mental health" },
  active: { name: "Physical activity", short: "Physical activity" },
  family: { name: "Family and young people", short: "Family support" },
  older:  { name: "Older people and carers", short: "Older people & carers" },
  money:  { name: "Money, housing and work", short: "Money & housing" }
};

HUB.venues = {
  hub:     "The Hub, 12 Market Street, Northfield NF1 2AB",
  library: "Northfield Library (ground floor), Church Road",
  park:    "Riverside Park – meet at the park café",
  stannes: "St Anne's Community Centre, Elm Grove",
  online:  "Online – we email you a video link"
};

HUB.services = [
  { id: "talking-space", cat: "mental", name: "Talking Space drop-in",
    summary: "A friendly place to talk to a trained listener about anything on your mind. No appointment needed.",
    who: "Adults aged 18 and over", when: "Tuesdays and Thursdays, 10am to 1pm", where: "hub",
    cost: "Free", access: "Just turn up", keywords: "stress anxiety low mood lonely talk listen" },
  { id: "mindful", cat: "mental", name: "Mindful Mondays",
    summary: "A gentle six-week group to learn simple breathing and relaxation skills.",
    who: "Adults aged 16 and over", when: "Mondays, 6pm to 7pm", where: "online",
    cost: "Free", access: "Book a place", keywords: "mindfulness relax sleep calm breathing" },
  { id: "coaching", cat: "mental", name: "One-to-one wellbeing coaching",
    summary: "Up to six private sessions with a wellbeing coach to set small goals that matter to you.",
    who: "Adults living in Northfield", when: "Weekdays by appointment", where: "hub",
    cost: "Free", access: "Refer yourself by phone or ask your GP", keywords: "coach goals confidence support" },
  { id: "bereavement", cat: "mental", name: "Bereavement support group",
    summary: "Meet other people who have lost someone close, with support from a trained volunteer.",
    who: "Anyone aged 18 and over", when: "First Wednesday of the month, 2pm to 3:30pm", where: "stannes",
    cost: "Free", access: "Call us before your first visit", keywords: "grief loss death bereaved" },

  { id: "health-walks", cat: "active", name: "Health Walks",
    summary: "Short, flat, friendly walks led by a walk leader. Go at your own pace.",
    who: "Everyone. Walks are step-free and suitable for wheelchairs and buggies", when: "Wednesdays at 10:30am and Saturdays at 10am", where: "park",
    cost: "Free", access: "Book a place", keywords: "walking exercise outdoors fitness" },
  { id: "chair-exercise", cat: "active", name: "Seated exercise class",
    summary: "Fun, low-impact exercise done sitting on a chair. Good for balance and strength.",
    who: "Older adults or anyone with limited mobility", when: "Fridays, 11am to 12pm", where: "stannes",
    cost: "£2 per session (free if you get Pension Credit)", access: "Book a place", keywords: "chair seated balance mobility falls" },
  { id: "c25k", cat: "active", name: "Beginners' running group",
    summary: "A nine-week plan to go from walking to running five kilometres, with a friendly group.",
    who: "Adults who are new to running", when: "Tuesdays, 6:30pm", where: "park",
    cost: "Free", access: "Book a place", keywords: "running jogging couch 5k fitness" },

  { id: "stay-play", cat: "family", name: "Stay and Play",
    summary: "Play, songs and stories for babies and young children, with a cuppa and a chat for adults.",
    who: "Children aged 0 to 5 and their parents or carers", when: "Mondays and Thursdays, 9:30am to 11:30am", where: "library",
    cost: "Free", access: "Just turn up", keywords: "baby toddler parent play children" },
  { id: "parenting", cat: "family", name: "Parenting Plus course",
    summary: "An eight-week course with practical tips on routines, behaviour and staying calm.",
    who: "Parents and carers of children aged 2 to 11", when: "Wednesdays, 12:30pm to 2:30pm (crèche available)", where: "hub",
    cost: "Free", access: "Book a place", keywords: "parenting behaviour course family" },
  { id: "young-carers", cat: "family", name: "Young Carers Club",
    summary: "A break and some fun for young people who look after someone at home.",
    who: "Young people aged 8 to 17", when: "Fridays, 4pm to 6pm in term time", where: "stannes",
    cost: "Free, with a snack", access: "Call us to register", keywords: "young carers teenagers club" },

  { id: "memory-cafe", cat: "older", name: "Memory Café",
    summary: "A relaxed café for people living with memory loss or dementia, and the people who care for them.",
    who: "People with memory problems and their carers", when: "Second and fourth Tuesday, 2pm to 4pm", where: "library",
    cost: "Free", access: "Just turn up", keywords: "dementia memory older carers cafe" },
  { id: "digital-buddies", cat: "older", name: "Digital Buddies",
    summary: "Patient, one-to-one help with phones, tablets, email, video calls and online forms.",
    who: "Anyone who wants help to get online", when: "Thursdays, 1pm to 3pm", where: "library",
    cost: "Free – you can borrow a tablet", access: "Book a place", keywords: "computer phone tablet internet online help digital" },
  { id: "carers-coffee", cat: "older", name: "Carers' coffee morning",
    summary: "Time for you, with other carers who understand. Get advice about support and breaks.",
    who: "Unpaid carers of any age", when: "Last Friday of the month, 10am to 12pm", where: "hub",
    cost: "Free", access: "Just turn up", keywords: "carers caring support coffee" },

  { id: "money-advice", cat: "money", name: "Money advice clinic",
    summary: "Free, private advice on debt, bills and benefits from a trained adviser.",
    who: "Anyone living in Northfield", when: "Mondays and Wednesdays, 10am to 4pm", where: "hub",
    cost: "Free", access: "Book an appointment by phone", keywords: "debt money benefits bills cost of living" },
  { id: "warm-space", cat: "money", name: "Warm Space and energy advice",
    summary: "A warm, welcoming room with free hot drinks, plus help to lower your energy bills.",
    who: "Everyone", when: "Weekdays, 9am to 5pm (October to March)", where: "hub",
    cost: "Free", access: "Just turn up", keywords: "warm heating energy bills cold winter" },
  { id: "job-cafe", cat: "money", name: "Jobs and Skills Café",
    summary: "Help with CVs, job searching and finding courses, in an informal drop-in.",
    who: "Adults looking for work or training", when: "Tuesdays, 1pm to 3pm", where: "library",
    cost: "Free", access: "Just turn up", keywords: "jobs work cv training skills employment" }
];

/* Weekly event templates. Dates are generated from today's date so the
   calendar always shows upcoming events when the prototype is opened. */
HUB.eventTemplates = [
  { key: "walk-wed", service: "health-walks", title: "Health Walk: riverside loop", day: 3, start: "10:30", end: "11:30", venue: "park", capacity: 20 },
  { key: "walk-sat", service: "health-walks", title: "Saturday Health Walk", day: 6, start: "10:00", end: "11:00", venue: "park", capacity: 20 },
  { key: "mindful", service: "mindful", title: "Mindful Mondays (online)", day: 1, start: "18:00", end: "19:00", venue: "online", capacity: 15 },
  { key: "chair", service: "chair-exercise", title: "Seated exercise class", day: 5, start: "11:00", end: "12:00", venue: "stannes", capacity: 16 },
  { key: "run", service: "c25k", title: "Beginners' running group", day: 2, start: "18:30", end: "19:30", venue: "park", capacity: 25 },
  { key: "parenting", service: "parenting", title: "Parenting Plus: managing big feelings", day: 3, start: "12:30", end: "14:30", venue: "hub", capacity: 12 },
  { key: "digital", service: "digital-buddies", title: "Digital Buddies: get online with confidence", day: 4, start: "13:00", end: "15:00", venue: "library", capacity: 8 },
  { key: "cook", service: "warm-space", title: "Cook on a budget workshop", day: 2, start: "11:00", end: "12:30", venue: "hub", capacity: 10, every: 2 },
  { key: "sleep", service: "mindful", title: "Sleep better workshop", day: 4, start: "18:00", end: "19:30", venue: "hub", capacity: 20, every: 2 }
];

HUB.news = [
  { id: "n1", type: "story", title: "“The walks gave me my confidence back”",
    date: "2026-11-12", cat: "active",
    summary: "After a fall, Maureen (74) was nervous about leaving the house. Now she leads a Saturday Health Walk.",
    body: [
      "Maureen joined the Wednesday Health Walk in the spring, after a fall left her worried about going out alone.",
      "“At first I only did half the route. The walk leader stayed at the back with me and never rushed me.” Within three months she was walking the full loop.",
      "She has now trained as a volunteer walk leader. “It’s about the chat as much as the walking. I’ve made friends for life.”"
    ] },
  { id: "n2", type: "news", title: "Warm Space opens for winter",
    date: "2026-11-03", cat: "money",
    summary: "Our Warm Space is open every weekday until the end of March, with free drinks and energy advice.",
    body: [
      "From 3 November the Hub’s ground-floor room is open as a Warm Space, Monday to Friday, 9am to 5pm.",
      "You can drop in for a hot drink, use free Wi-Fi, or speak to an energy adviser about lowering your bills. You do not need to book."
    ] },
  { id: "n3", type: "story", title: "From Stay and Play to volunteering",
    date: "2026-10-21", cat: "family",
    summary: "Amira first came to Stay and Play as a new mum who had just moved to the area.",
    body: [
      "“I didn’t know anyone in Northfield. My health visitor told me about Stay and Play, and I came the next Monday.”",
      "Two years on, Amira helps run the Thursday session and translates for families who speak Arabic.",
      "“Now I’m the one saying hello at the door. I know how much that first hello matters.”"
    ] },
  { id: "n4", type: "news", title: "New: Digital Buddies at the library",
    date: "2026-10-07", cat: "older",
    summary: "Free one-to-one help with phones, tablets and online forms, every Thursday afternoon.",
    body: [
      "Our trained volunteers can help you set up a phone, make a video call, book a GP appointment online or fill in a form.",
      "You can borrow a tablet if you do not have one. Sessions are one-to-one and last up to an hour. Please book a place so we can match you with a volunteer."
    ] },
  { id: "n5", type: "story", title: "“I finally felt listened to”",
    date: "2026-09-18", cat: "mental",
    summary: "Dan dropped in to Talking Space during a hard time at work. Here is what happened next.",
    body: [
      "Dan was struggling with stress and poor sleep but did not feel ready to speak to his GP.",
      "“I walked past the Hub three times before I went in. The listener just let me talk. No forms, no pressure.”",
      "He later joined the Sleep Better workshop and six coaching sessions. “Small steps, but they added up.”"
    ] },
  { id: "n6", type: "news", title: "Money advice clinic adds a Wednesday session",
    date: "2026-09-02", cat: "money",
    summary: "Because of high demand, the clinic is now open on Mondays and Wednesdays.",
    body: [
      "Our free money advice clinic is now open two days a week. Advisers can help with debt, benefits, bills and budgeting.",
      "Call 01632 960 123 to book an appointment. Appointments last about 45 minutes and are private."
    ] }
];

/* ---------- Helpers shared by pages ---------- */
HUB.serviceById = function (id) { return HUB.services.find(function (s) { return s.id === id; }); };

HUB.pad = function (n) { return (n < 10 ? "0" : "") + n; };
HUB.iso = function (d) { return d.getFullYear() + "-" + HUB.pad(d.getMonth() + 1) + "-" + HUB.pad(d.getDate()); };
HUB.parseIso = function (s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
HUB.fmtDate = function (d, opts) {
  return d.toLocaleDateString("en-GB", opts || { weekday: "long", day: "numeric", month: "long" });
};
HUB.fmtTime = function (t) {
  var h = +t.split(":")[0], m = t.split(":")[1];
  var suffix = h >= 12 ? "pm" : "am"; var h12 = h % 12 || 12;
  return h12 + (m === "00" ? "" : ":" + m) + suffix;
};

/* Generate dated events for the next ~70 days. */
HUB.buildEvents = function () {
  var out = [], today = new Date(); today.setHours(0, 0, 0, 0);
  for (var i = 0; i < 70; i++) {
    var d = new Date(today); d.setDate(today.getDate() + i);
    HUB.eventTemplates.forEach(function (t) {
      if (d.getDay() !== t.day) return;
      var week = Math.floor(i / 7);
      if (t.every && week % t.every !== 0) return;
      var svc = HUB.serviceById(t.service);
      var id = t.key + "-" + HUB.iso(d);
      // deterministic "spaces left" so the prototype looks realistic
      var hash = 0; for (var c = 0; c < id.length; c++) hash = (hash * 31 + id.charCodeAt(c)) % 997;
      var left = Math.max(0, Math.round(t.capacity * ((hash % 100) / 100)));
      if (hash % 11 === 0) left = 0;
      out.push({ id: id, title: t.title, date: HUB.iso(d), start: t.start, end: t.end,
        venue: t.venue, cat: svc.cat, service: svc.id, capacity: t.capacity, left: left,
        summary: svc.summary, cost: svc.cost });
    });
  }
  out.sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  return out;
};
HUB.events = HUB.buildEvents();
HUB.eventById = function (id) { return HUB.events.find(function (e) { return e.id === id; }); };

/* ===== Noticeboard redesign additions ===== */
HUB.paper = { mental: "mind", active: "move", family: "family", older: "older", money: "money" };

/* Needs-first wayfinding: everyday phrases mapped to services */
HUB.needs = [
  { id: "company", label: "I'd like some company", sub: "Friendly groups, cafés and drop-ins", paper: "older",
    services: ["talking-space", "memory-cafe", "carers-coffee", "health-walks", "digital-buddies", "warm-space"] },
  { id: "move", label: "I want to move more", sub: "Gentle walks, seated exercise, running", paper: "move",
    services: ["health-walks", "chair-exercise", "c25k"] },
  { id: "mind", label: "My mind feels heavy", sub: "Someone to talk to, calm skills, grief support", paper: "mind",
    services: ["talking-space", "mindful", "coaching", "bereavement"] },
  { id: "money", label: "Money is on my mind", sub: "Debt, bills, benefits, warmth, work", paper: "money",
    services: ["money-advice", "warm-space", "job-cafe"] },
  { id: "kids", label: "I've got children", sub: "Play, parenting, young carers", paper: "family",
    services: ["stay-play", "parenting", "young-carers"] },
  { id: "caring", label: "I look after someone", sub: "Support and a break for carers", paper: "older",
    services: ["carers-coffee", "memory-cafe", "young-carers", "coaching"] },
  { id: "online", label: "I want help getting online", sub: "Phones, tablets, forms, video calls", paper: "family",
    services: ["digital-buddies", "job-cafe"] }
];
HUB.needById = function (id) { return HUB.needs.find(function (n) { return n.id === id; }); };

/* Access and sensory information for each venue */
HUB.venueInfo = {
  hub:     { stepFree: "Step-free entrance", loop: "Hearing loop", toilet: "Accessible toilet", noise: "Can be busy at lunchtime; quiet room available", travel: "Buses 4 and 12 stop 2 minutes away" },
  library: { stepFree: "Step-free entrance", loop: "Hearing loop", toilet: "Accessible toilet", noise: "Usually quiet", travel: "Free parking for 2 hours" },
  park:    { stepFree: "Flat, smooth paths", loop: null, toilet: "Toilets in the café", noise: "Outdoors", travel: "Car park by the café; bus 12" },
  stannes: { stepFree: "Ramp at the side door", loop: null, toilet: "Accessible toilet", noise: "Can be lively", travel: "Small car park; bus 4" },
  online:  { stepFree: null, loop: "Live captions on", toilet: null, noise: "From your own home", travel: "We can lend you a tablet" }
};

/* "Your first visit" guides — what happens, step by step */
HUB.firstVisit = {
  "talking-space": ["Come to the Hub reception on Market Street.", "Say you are here for Talking Space. You do not need to give your full name.", "A trained listener will take you to a quiet room. You choose what to talk about.", "Stay as long as you like, up to about 45 minutes. You can leave at any time."],
  "health-walks": ["Meet at the park café 10 minutes before the start.", "Look for the walk leader in a yellow Hub jacket. They will ask for your first name.", "The walk is flat and about 45 minutes. The leader stays at the back, so nobody is left behind.", "Afterwards, most people stay for a cup of tea in the café. This is optional."],
  "stay-play": ["Come to the ground floor of Northfield Library.", "Sign in on the sheet at the door. Bring your child's red book if you have it.", "There are toys, songs and a story at the end. A cuppa is free for adults.", "Arrive and leave when it suits you and your child."],
  "memory-cafe": ["Come to the library meeting room. The door is signed from the entrance.", "A volunteer will greet you both and find you a table.", "There is tea, cake, music and gentle activities. Nobody has to join in.", "Carers can talk to an adviser in a quiet corner if they wish."],
  "money-advice": ["Phone us to book a 45-minute appointment.", "Bring any letters or bills you are worried about, if you can.", "You will meet a trained adviser in a private room.", "You leave with a written list of next steps."],
  "mindful": ["Book a place. We email you a video link the day before.", "Join from a phone, tablet or computer. Your camera can stay off.", "A trainer leads a calm 45-minute session. You will not be asked to speak.", "Each week builds on the last, but you can join at any point."]
};
HUB.firstVisitFor = function (s) {
  return HUB.firstVisit[s.id] || [
    "Come to " + HUB.venues[s.where].split(",")[0] + ". Say you are here for " + s.name + ".",
    "A member of the team will welcome you and show you where to go.",
    "It runs " + s.when.charAt(0).toLowerCase() + s.when.slice(1) + ".",
    "You can leave at any time. Tea and coffee are free."
  ];
};
