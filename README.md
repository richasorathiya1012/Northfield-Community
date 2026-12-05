# Northfield Wellbeing Hub (RSS Hub) – Website Prototype

A student prototype website for the fictional **Northfield Community Wellbeing Hub**, made for an HCI and Usability Engineering module. The site helps local people find support for mental health, physical activity, families, older people and carers, and money worries. It also lets them see what is on, book a place at an event and contact the Hub.

The site is built with plain **HTML, CSS and JavaScript**. It needs no frameworks, build tools or server.

> **Note:** RSS Hub, its services, people and phone numbers are made up. Nothing typed into the forms is sent anywhere.

## How to view

**Option 1 – On your computer**

1. Download or clone this repository:
   ```bash
   git clone https://richasorathiya1012.github.io/Northfield-Community/
   ```
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari).
3. Keep JavaScript turned on.

**Option 2 – GitHub Pages (optional)**

If GitHub Pages is turned on for this repository (Settings → Pages → deploy from the `main` branch), the site can be viewed at:
`https://richasorathiya1012.github.io/Northfield-Community/`

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Cork noticeboard: choose the note that sounds most like you |
| Find support | `services.html` | All support, grouped by type, with "What happens on your first visit" |
| What's on | `events.html` | Weekly events with a filter by type |
| Calendar | `calendar.html` | Month calendar; choose a day, then "Book" |
| Book a place | `book.html` | Five-step booking form with a drop-down date picker |
| Noticeboard | `news.html` | News and community stories |
| Talk to us | `contact.html` | Contact form and common questions |

On a phone or narrow window, press **Menu** to open the navigation.

## Things to try

1. On the Home page, choose a note and read the matching support.
2. On **What's on**, filter the events by type.
3. On **Calendar**, choose a day and press **Book**. The event and date fill in by themselves.
4. Complete a booking, and make one mistake on purpose to see the error messages.
5. Try the **Bigger text** and **High contrast** buttons at the top of any page.
6. Move through a page using only the **Tab** and **Enter** keys.

## Accessibility features

- Skip link and a strong yellow focus outline for keyboard users
- Labels on every form field, and an error summary that links to each problem
- **Bigger text** and **High contrast** settings, remembered on the device
- Atkinson Hyperlegible font, designed for readers with low vision
- Responsive, mobile-first layout
- Respects the "reduced motion" setting
- A message with a phone number if JavaScript is turned off
- Checked with axe-core 4.14: no serious or critical problems on any page

## Project structure

```
Northfield Community/
├── index.html
├── services.html
├── events.html
├── calendar.html
├── book.html
├── news.html
├── contact.html
├── css/
│   └── style.css      # all styles (mobile-first, responsive)
├── js/
│   └── main.js        # menu, settings, filter, calendar, booking and form checks
└── fonts/             # Atkinson Hyperlegible and Kalam (SIL Open Font License)
    └── OFL-LICENSE.txt
```

## Known issues

- The **Back** button shows on Step 1 of the booking form, where it does nothing.
- On five pages, the top bar (phone number and settings) sits outside a page landmark.
- Events are stored in `js/main.js`, so there is no real booking system or back end.

## Credits

- Fonts: [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (Braille Institute) and Kalam, both under the SIL Open Font License.
- Design patterns such as the error summary and step-by-step forms are based on the [GOV.UK Design System](https://design-system.service.gov.uk/).
