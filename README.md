# Vertex Group of Education — multi-page website

Static website. You don't need a build step to host it: upload the files to any web host.

## Pages and their scroll effects
| Page | File | Scroll effect |
|---|---|---|
| Home | `index.html` | An arch photo opens out to a full-screen campus view, then university tiles zoom in |
| Universities | `universities.html` | The five universities scroll sideways as you scroll down, then a comparison tool |
| University detail ×5 | `university-vgu/jecrc/sgvu/nims/jnu.html` | The photo column stays in place and changes as the text scrolls, plus a draggable photo gallery |
| Programs | `programs.html` | Cards stack on top of each other, plus a programme filter |
| About | `about.html` | A gold line draws itself through the five commitments, plus Jaipur photos at different scroll speeds and the photo credits |
| Admissions | `admissions.html` | The four steps change while the section stays pinned, then documents and FAQ |
| Contact | `contact.html` | Calm fade-ins with the inquiry form |

Every page has:
- the entry gate, which locks the site until the student submits the form
- smooth page-to-page transitions in supporting browsers
- a custom cursor and buttons that pull towards the mouse, on mouse devices only
- the booking pop-up and the WhatsApp button

## Logo intro
After a student submits the gate form, a 7-second brand reel plays: The Mark → Logotype → The Seal → On campus → Welcome. The logo then flies into the top-left corner of the menu bar. There is a Skip button. People with reduced motion turned on get a short fade instead. The official logo file is used as-is; it is only cropped.

## Editing content
- Text, facts and photo lists for the universities and courses are in `js/data.js`.
- Page layouts are in `build.mjs`. After editing either file, run `node build.mjs` to regenerate the HTML pages.
- Behaviour is in `js/app.js`. Styles are `css/styles.css` (design system) and `css/site.css` (page components).
- Animation libraries load from jsDelivr: GSAP 3.15.1 with ScrollTrigger (free for commercial use since April 2025) and Lenis 1.3.32 (MIT licence). If they fail to load, the site still works with static layouts.

## Before going live
1. **Photo permissions.** VGU, JECRC, JNU and NIMS (campus life) photos, and one SGVU photo, are copied from the universities' official websites. Their rights belong to the universities, so get written permission before publishing. The Wikimedia Commons photos (SGVU, the NIMS entrance and the Jaipur landmarks) are credited on `about.html#credits` as their licences require.
2. **Lead capture and verification.** Follow `FIREBASE-SETUP.md` (free Spark plan). After setup, students verify their email with Google and every lead is saved to Firestore. Until `js/firebase-config.js` is filled in, the login works without verification and leads stay in the student's own browser.
3. **Contact details.** The phone numbers and email came from the old site. Check they're real.
4. **Facts.** These were checked against each university's own pages in December 2026. See `reports/Jaipur campus photos and design.md`. NAAC grades have not been checked on naac.gov.in, and NIMS publishes no NAAC grade we could verify.
