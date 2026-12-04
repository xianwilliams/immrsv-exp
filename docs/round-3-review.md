# Nick’s December 2 website review

The requested website revisions were approved for publication on December 4, 2026 to the existing `https://immrsv-exp.vercel.app` project. Content has been published to the existing Sanity dataset; the production build is verified locally at `http://127.0.0.1:3201`. This checklist follows the December 2, 2026 email in `Gmail - IMMRSV _ Round 2 Website + Google Slides Template.pdf`.

## Completed requests

| Email item                                                 | Implementation                                                                                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Keep the approved top-bar formatting                       | Existing block logo, navigation, contact button, and theme toggle retained.                                                                                                                            |
| Keep navigation visible while content scrolls behind it    | Sticky, opaque header with anchor offsets. Checked throughout the page. The existing side-border reveal now animates without resizing the content, preventing mobile navigation targets from shifting. |
| Remove the homepage slideshow                              | Homepage opens directly with the project grid. No replacement reel added.                                                                                                                              |
| Six projects, two rows of three, visible without scrolling | Pandora, Maison Margiela, Crumbl Conference, Edmonton, HQ, and Starry, in that order. Verified at 1024×768, 1366×768, 1440×900, and 1920×1080. Smaller screens adapt to two or one columns.            |
| Remove the CASE STUDIES heading                            | No visible section heading. Existing thumbnail zoom and arrow retained on desktop.                                                                                                                     |
| Remove small notes under case-study photos                 | Descriptive photo captions removed from popup galleries, full case pages, and enlarged-image viewers. Project titles, agency credits, and the gallery position counter remain.                         |
| Swipe through photos on mobile, eliminate image clicks     | Native horizontal swipe galleries on mobile homepage cards and case pages. Tapping a photo does not open a modal. The separate project-title link still opens the full story.                          |
| Pandora copy                                               | Supplied paragraph and CNC agency/photography credit used in both popup and full page.                                                                                                                 |
| Maison Margiela copy                                       | Supplied paragraph and CNC agency/photography credit used in both places.                                                                                                                              |
| Crumbl Conference                                          | Three women at the photo booth used as the thumbnail. Supplied paragraph and Peak End Creative/Crumbl credit applied.                                                                                  |
| Crumbl Edmonton                                            | Exact linked dog/cookie photograph used as thumbnail. Supplied paragraph, results, and credit applied. Linked video added to the case page with playback controls.                                     |
| Crumbl HQ                                                  | Exact linked cookie/box photograph used as thumbnail. Supplied paragraph and credit applied.                                                                                                           |
| Starry                                                     | Supplied paragraph and Fuse Marketing/Motive credits applied. Corrected the obvious “During 2023’s 023” typo to “During the 2023.”                                                                     |
| Remove About photos                                        | Removed.                                                                                                                                                                                               |
| About headline and alignment                               | Left-aligned, stacked “YOUR PROJECT. SCALABLE PRODUCTION SUPPORT.” Red caption remains below at its existing small size.                                                                               |
| About copy                                                 | Selected Nick’s shorter Option 2, split into two paragraphs for readability. Original wording retained, same paragraph font size, right-aligned.                                                       |
| Keep service layout and open on hover                      | Existing layout retained. Pointer hover opens a service. Native tap and keyboard controls remain available.                                                                                            |
| Replace six service descriptions                           | All six supplied descriptions applied, including “Specialty Staffing” and “And Then Some...”                                                                                                           |
| Keep client format; future scroller                        | Current centered logo rows retained. No scroller introduced prematurely.                                                                                                                               |
| Remove logo hover project previews                         | Logos are static, without preview popups, hover enlargement, or case-study links.                                                                                                                      |
| Remove Comfort Cases                                       | Removed from the client lineup.                                                                                                                                                                        |
| Add Olay, St Regis, Aptive, Swig                           | All four added; existing enabled clients preserved. Aptive’s empty SVG artboard margins trimmed for consistent visual sizing.                                                                          |
| Remove contact photo and center form                       | Photo removed; form centered.                                                                                                                                                                          |
| Rounded gray entry fields                                  | Applied to name, email, subject, and message fields in light and dark themes.                                                                                                                          |
| Contact wording                                            | “Tell Us About Your Project.”, “LET’S CONNECT.”, the supplied introduction, and the supplied message placeholder applied.                                                                              |
| Browser tab title                                          | IMMRSV \| Scalable Experiential Production \| SLC-Based                                                                                                                                                |

## Media sources

- Conference cover: supplied archive, `2023 Manager_s Conference/Crumbl Class of 23 Managers Conference206.jpg`.
- Edmonton cover: Nick’s linked Drive file `1HB7eNPJKZD3a8WqHnEO62-Yzjhj91OQ8`.
- Edmonton video: Nick’s linked Drive file `1qurUpJzPrnWLspjisVmouqwlVc0rXP8I`. Web-optimized MP4, approximately 24 seconds. Playback verified.
- HQ cover: Nick’s linked Drive file `11usijex_eC9ecHtmy_RH3YdebgtQs13n`.
- St Regis, Aptive, Swig: attachments to Nick’s December 2 email. Transparent originals preserved; only Aptive’s canvas bounds changed.
- Olay: official Olay website wordmark, `https://www.olay.com/cdn/shop/files/olay-logo.webp?v=1779268456&width=600`. The email connector could not retrieve the Illustrator attachment, so this official asset is used.
- Conference and HQ cover photos already existed in the galleries. Those existing assets are reused for the requested thumbnails; gallery order is unchanged.

## Verification

- Next.js and Studio TypeScript checks passed.
- Optimized Next.js production build passed; the local preview serves that build.
- All 19 existing unit tests passed.
- `scripts/verify-round-three.mjs` checks the six-project layout, header stacking, service hover and keyboard behavior, static logos, centered fields, all six project popups and routes, matching story/credit text, Edmonton video playback, mobile photo scrolling, dark mode, overflow, and browser errors.
- `scripts/verify-contact.mjs` passed at desktop and mobile sizes. Success, failure, retry, duplicate-submit protection, and staying on the page were tested with mocked requests. No real email was sent.
- Long copy passages were compared with the extracted email; the Starry date typo is the only wording correction.
- Desktop, mobile, contact, logo, and video screenshots are saved locally under ignored `qa/`.

## December 4 publication

The approved content was migrated into the existing `mp1drxt3/production` Sanity dataset using `studio/scripts/publish-round-three.ts`. The migration defaults to a dry run and requires explicit `--apply`; it uses revision guards and saves a backup under ignored `qa/sanity-backups/`. Transaction: `Lry1XFGn6uXG8MrvQfT8Pn`.

The published documents were compared against the backup: only the requested fields in Homepage, Site settings, and the six featured projects changed, plus four new client logos. Existing gallery order, role labels, routes, and other content were preserved. Conference/HQ covers reuse their existing gallery assets. New logos, the Edmonton cover, and the Edmonton video are hosted in Sanity.

The local override was removed. `lib/cms/round-three.ts` now supplies only the migration and offline development fixture; connected CMS content is authoritative. The existing hosted Studio was updated for the optional case-study video field. The embedded `/studio` uses the same shared schema.

Nick’s form key is configured in the existing immrsv-exp Vercel project. No real form test was sent. The domain and Google Workspace DNS remain unchanged. Publishing to the review address does not complete the final domain cutover.

## Launch discussion still to resolve

Nick clarified that occasional visitor stats would be useful, while reliable inquiry delivery is his priority. At the user's request, free Google Analytics has now been configured in a dedicated IMMRSV account under Fruitstand, with the permanent domain as the stream URL and reporting on the existing Vercel review site. See `docs/analytics-handoff.md` for account details, consent behavior, verification, and handoff.

His Google Suite question is separate from the visual revisions. Review and preserve existing email DNS settings during the domain cutover. Nick’s Web3Forms recipient key is configured; verify real delivery to his inbox after the review email has been sent and before launch. No email-account or DNS changes were made. Analytics does not confirm email delivery.

Nick has chosen agency-managed ongoing updates. Existing internal Studio access is retained. No client account invitation or new billing arrangement was created.

## Scope audit

Rechecked against Nick’s email after the request to make only the specified changes. Unrequested gallery reordering, role-label edits, background-banner project selection changes, and test-page exclusion were removed from the revision. Existing galleries, role labels, additional story fields, project routes, footer, and banner selections remain intact. Only the requested six projects are featured on the homepage.

Implementation choices: Option 2 for About (Nick explicitly offered the choice); a correction to the obvious Starry date typo; touch and keyboard fallbacks for hover interactions; and a border-animation fix needed to keep the new sticky navigation’s mobile anchor targets stable. Olay uses an official website asset rather than the inaccessible Illustrator attachment, as recorded above.
