# EIS site redesign plan

Prepared Tuesday 8 December 2026. Target launch: **Wednesday 20 January 2027**.

## Goal

Turn eagleinfosolutions.com from a long brochure into a page that gets people to **book a repair** (primary) and **enquire about a device** (secondary). Keep every fact, price, review, link, form, route (`/repairs`, `/contact`…) and section id so search rankings and shared links keep working.

## What changes, and why

| Today | After |
|---|---|
| 13 sections plus footer; repair booking is 11th | 8 sections; repairs and pricing come right after the hero |
| A drawn mock laptop and KPI cards in the hero | A real photo of the shop, bench or a finished repair, plus one "Book a repair" button |
| Small all-caps labels above 12 headings, one italic gold phrase | Plain headings that say the thing |
| "10+ years", "500+ clients", "4.9★" unverified | Kept only if confirmed; otherwise removed |
| One 2,300-line `page.tsx` with CSS in a string | Section modules, one `tokens.css`, tested form submission |

### Proposed section order (13 → 8)

1. **Hero:** real photo, headline, one sentence, "Book a repair" and "Get a quote".
2. **Repairs:** ACMT promise, the UGX price guide, the booking form button. *(today: Repairs)*
3. **Devices:** Apple / HP / Dell / Lenovo catalog, refurbished with 6-month warranty. *(today: Products)*
4. **Services:** support, networking, power, software. *(today: Services, folded in)*
5. **Institutional:** RFQ/tender support, company profile download. *(today: Institutional + documents band)*
6. **Reviews:** the real Google reviews, linked. *(today: testimonials band)*
7. **About:** story, ACMT credentials, team, projects. *(today: About + Team + Projects)*
8. **FAQ and contact:** questions, map, form, WhatsApp. *(today: FAQ + Contact)*

Then the footer.

## Timeline

| Week | Dates | Work | Who | Done when |
|---|---|---|---|---|
| 1 | Wed 9 – Fri 11 Dec | **Material:** photograph the shop front, repair bench, technicians and a few finished repairs; confirm or drop the 10+/500+/4.9 figures; confirm the primary action. Commit the current polish. | You | Photos in a shared folder; figures confirmed |
| 1–2 | Wed 9 – Thu 17 Dec | **Code foundation (Pocock):** move colours into `tokens.css`; one section list and `useSectionNavigation`; `submitEnquiry()` with tests for both forms; split `page.tsx` into section modules; fix the lint error. No visual change. | Claude | Build and tests green; site looks identical |
| 2 | Fri 18 Dec | **Direction (Hallmark):** pick the theme and layout, write the Picks block and hero sketch. | Claude, then your review | You approve the direction |
| 3 | Mon 21 – Tue 22 Dec | **Nav and hero build** with your photos; hero review at 1280×800 and phone. | Claude | Hero passes review; you approve |
| — | Wed 23 Dec – Sun 3 Jan | Holiday break | — | — |
| 4–5 | Mon 4 – Wed 13 Jan | **Sections 2–8 and footer** in the new order; eyebrows, mock device and filler bands removed; copy changes listed before/after for your sign-off. | Claude | All sections built; copy approved |
| 5 | Thu 14 – Mon 18 Jan | **Sweep and QA:** Hallmark checks, finish review, keyboard and screen-reader pass, phones/tablets/laptops, page speed, both forms end to end. | Claude, you test on your phone | No open failures; forms deliver |
| 6 | Tue 19 – Wed 20 Jan | **Launch:** deploy to the VPS (Netlify stays as rollback), check search console and form deliveries for 48 hours. | Claude, you approve deploy | Live; enquiries arriving |

About **15 working days** of build across 6 calendar weeks, including the holiday break.

## Your decisions and inputs

- **Photos by Fri 11 Dec.** This is the biggest lever. If they're late, the build uses stand-in photos in marked slots that your own replace later, and launch still holds.
- **Figures:** confirm 10+ years, 500+ clients and the 4.9 rating, or they come off.
- **Approvals:** the direction (18 Dec), the hero (22 Dec), the copy changes (13 Jan), the deploy (19 Jan).

## Risks

- **Search rankings:** keep every route, section id and page title. A redirect check runs before launch.
- **Forms:** the contact form posts to `/.netlify/functions/contact` and the repair form to `/api/repair-requests`. Both get tests in week 1–2 and an end-to-end check in week 5.
- **Holiday slippage:** if direction approval slips past 22 Dec, launch moves by the same number of working days.
