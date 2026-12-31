# Turkish Bar Torino: the website

The website for **Turkish Bar**, the open-air kiosk bar at Via Osasco, 21a, 10141 Torino.
It has one page in Italian (`/`) and one in English (`/en/`), and it is built to show up when
people search for bars in Torino or Turin.

- Address: **https://turkishbartorino.it** (Italian at `/`, English at `/en/`). `www.` and the
  old `turkishbartorino.sinadehesh.com` both forward there.
- Built with React, TypeScript and Tailwind (in `app/`), but **rendered to plain HTML at build
  time**: every word, price and photo is in the page itself, so Google reads it all and the page
  shows before any script loads. No tracking, no cookies. Fonts (Fraunces, Plus Jakarta Sans,
  Caveat) are on our own server, so no Google Fonts privacy problem under EU rules. Photos are
  sent as small AVIF files sized to the screen.
- The look (Dec 12, 2026 redesign): a garden bar at night. Neon-sign logo, a string of 14 lights
  under the menu bar that light up as you scroll, cream "paper" sections, a chalkboard card,
  Polaroid photos, amber and terracotta "coaster" buttons.
- Menu with tabs, search and filters (alcohol-free, no allergens, up to €3), Info and "Plan a visit" panels, and accessibility settings (less motion, high
  contrast, larger text).
- Live "Open now · closes at 22:00" badge, always in Turin time, wherever the visitor is.
- Group requests become a WhatsApp message to the bar. Nothing is stored and nothing is faked.

## Change something

| To change | Edit | Then |
|---|---|---|
| Opening hours, phone, host name, P.IVA, Instagram/Facebook links | `site.config.json` | `npm --prefix app run build && node build.mjs && node check.mjs` |
| Any words on the site (Italian and English side by side; the new design's words are under `ui:`) | `src/content.mjs` | same |
| Prices and allergens | `menu.json` (and venue-kit's `menu.seed.json`) | same |
| Colours, fonts, effects | `app/src/styles.css` | same |
| Layout of a section | `app/src/sections/` (one file per section) | same |
| The notice strip at the top | `"notice"` in `site.config.json` (delete it to hide the strip) | same |
| Photos | drop files into `public/foto/` (names below) | same |
| Google rating and review quotes | `"reviews"` in `site.config.json` | same |

The first time on a new computer, run `npm --prefix app ci` once. Vercel does all of this by
itself on every push (`vercel.json`).

Hours: each line in `"hours"` lists days (`Mo Tu We Th Fr Sa Su`) with an opening and closing
time. A closing time after midnight works (for example `"closes": "01:00"`). The page text, the
hours table, the live badge and the Google data all update from that one place.

`check.mjs` stops a deploy if something would hurt search ranking or break a house rule: a
missing language link, a broken anchor, two H1s, broken structured data, an em or en dash, or
American spelling.

## Photos

Use **your own photos** (or ones the bar took). Photos on Google Maps mostly belong to the
customers who posted them, so copying them onto the website is a copyright problem. Photos the
bar uploaded to its own Google Business Profile are fine: download them there.

Save them in `public/foto/` with exactly these names (JPG, under 450 KB each, about 1600 px wide):

| File | What it shows | Where it appears |
|---|---|---|
| `dehors-sera.jpg` | The kiosk in the evening with the lights on (landscape) | The arched frame at the top |
| `drink-tavolino.jpg` | Drinks on a pink table under the trees (portrait) | The arch in "Il bar" |
| `te-tavolino.jpg` | Two hot drinks in Kimbo cups on a pink table | Menu card "Caffè e colazione" |
| `aperitivo.jpg` | A row of spritz with orange | Menu card "Aperitivo sotto le lucine" |
| `cocktail.jpg`, `toast.jpg` | Cocktails, ham and cheese toasties | Photo gallery |
| `te-turco.jpg`, `caffe.jpg` | Still wanted: Turkish tea in its tulip glass, and an espresso or cappuccino | Photo gallery, or a menu card (see below) |

All photos so far were taken by the owner's side (confirmed Dec 11 and 12, 2026; the Christmas, kiosk, shelves and window photos added Dec 15 confirmed as the bar's own the same day).

**Menu cards.** `"dayPhotos"` in `site.config.json` puts a photo on each menu card, in order
morning, afternoon, evening. `null` keeps the drawing. Now: `["te-tavolino.jpg", null,
"aperitivo.jpg"]`. When a photo of Turkish tea arrives, put its name in the middle.

**Where photos appear in the new design (Dec 12, 2026).** `heroPhoto` fills the top of the page.
The photo stack in "Il bar" uses `natale.jpg` to `natale-4.jpg` from 1 December to 6 January
(`"season": "christmas"`, checked in the browser, so they go away on 7 January without a rebuild) and
`vetrina-sera.jpg`, `bottiglie.jpg`, `drink-tavolino.jpg`, `cocktail.jpg`, `toast.jpg` the rest of the year
(lists in `app/src/sections/Vibe.tsx`; `natale-2` to `natale-4` are never in the gallery: `"gallery": false`);
the groups carousel uses `te-tavolino.jpg`, `dehors-sera.jpg` and `aperitivo.jpg`. Every photo
appears in the Polaroid gallery unless it has `"gallery": false`, sorted by its `"tag"` (`evening`, `drinks`, `food`, `tables`)
with its short caption `noteIt` / `noteEn`. (`aboutPhoto` and `dayPhotos` were for the old
design and are no longer used.) The descriptions (`it`, `en`) in
`site.config.json` must say only what the photo shows: the tea in `te-tavolino.jpg` is teabag
tea, so it is not called Turkish tea. If a photo is cropped badly, add `"pos": "50% 80%"` to
its entry (left-right, top-bottom) to choose which part stays in view.

Any photo that is missing is simply left out.

After adding or changing a photo, make the small, fast versions (needs Python with Pillow):

```
python3 tools/photos.py
```

It writes `<name>-480.avif`, `-800.avif` and `-1200.avif` next to each JPG. The build finds
them by themselves and lets each phone or computer pick the right size; the JPG stays as the
fallback for old browsers.

The link preview on WhatsApp and Facebook is `public/og-image.jpg` (1200x630), made from the
evening photo with the name on it.

## Reviews

The "Cosa dice chi ci è stato" section shows short, unchanged excerpts from public Google reviews,
the rating, the number of reviews and the month they were counted (`asOf`). Update the numbers
now and then so they stay true.

- Each quote has `lang` (the language it was written in) and `text` (the exact original words).
  Reviews written in Italian can also have `en`: Google's English translation, which the English
  page shows labelled "Translated from Italian by Google".
- The Italian page shows Italian originals, and English originals marked "In inglese". An Italian
  review with an empty `text` (we don't have the original words yet) appears only on the English
  page. To fix that, open the review in Google Maps, tap **See original**, and paste the Italian.
- Only first name and initial. No reviews written by the owner, staff or the person who made the
  site. Never edit a quote, and never mark these reviews up as star ratings for Google: Google does
  not allow a business to mark up reviews of itself or reviews copied from other sites.
- EU and Italian consumer law ask a business that shows reviews to say whether it checks them.
  The line under the quotes does that.

## Go live (free)

1. Sign in at vercel.com with GitHub. Click **Add New → Project**, pick **Sinadehesh/Turkishbar**,
   then click **Deploy**. `vercel.json` already holds every setting.
2. The address is **turkishbartorino.it** (bought Dec 2026, DNS at GoDaddy). It is added in Vercel
   (**Project → Settings → Domains**), with `www.turkishbartorino.it` forwarding to it. At GoDaddy
   the records are: `A` `@` `216.198.79.1` and `CNAME` `www` `cc24bd6f6bb7ec22.vercel-dns-017.com`
   (remove GoDaddy's own parked `A` records and any domain forwarding).
3. If you change the address, change `siteUrl` in `site.config.json` first. Every canonical link,
   language link, the sitemap and `llms.txt` use it.
4. After each deploy that changes the words, run `node indexnow.mjs` to tell Bing at once.

## Getting found: the plan

**What decides it.** Search "bar Torino" or "bars in Turin" on a phone and Google shows the
map pack first. It ranks bars by relevance, distance and prominence (reviews, links, mentions).
The website feeds all three, but the **Google Business Profile matters most**. Nobody can
promise first place for "bar Torino": big lists and directories hold those spots. What we can
win, and fast, are the searches made near the bar and the more specific searches below.

**Done on the site**
- Italian page at `/`, English at `/en/`, linked with `hreflang`. Italian is the default.
- Titles and H1 name the bar, "bar" and Torino/Turin. Descriptions say where, what and when.
- `BarOrPub` structured data: address, map pin, phone, hours, payments, outdoor seating.
- Visible FAQ written the way people search ("Dove si trova il Turkish Bar a Torino?").
- Sitemap with both languages, robots.txt, share image, icons, a fast page (about 17 KB zipped).
- Name, address and phone written the same way everywhere (Google checks this).

**Getting suggested by AI assistants** (ChatGPT, Gemini, Perplexity, Copilot, Claude)

They answer "a nice bar in Turin?" from what they can read and trust about a place: the website,
Google and Bing listings, review sites and articles. Nobody can make them call a bar "the best";
they repeat what many sources agree on. What we did and what still counts:

- The site states every fact plainly, in both languages, in text (not only in pictures): where,
  hours, what is served, parking, Wi-Fi, cards, groups, and what reviewers say.
- `/llms.txt` is a plain fact sheet built from the same copy, for assistants that look for one.
- `robots.txt` lets every crawler in, AI ones included.
- ChatGPT's search and Copilot use Bing: claim **Bing Places** (it can import the Google profile)
  and add the site to **Bing Webmaster Tools** (it can import from Search Console).
  `node indexnow.mjs` pings Bing after a change.
- The biggest lever is **more reviews in more places**. Ten 5-star Google reviews is a great start,
  but nearby places on lists have hundreds. A QR card on the counter, plus TripAdvisor and
  Restaurant Guru listings, is what moves the needle.

**Searches to aim for**

| Italian | English |
|---|---|
| bar Via Osasco, bar Borgo San Paolo, bar Cenisia | bar in Turin San Paolo, Turin outdoor bar |
| bar all'aperto Torino, chiosco Torino, bar con dehors Torino | open-air bar Turin, kiosk bar Turin |
| tè turco Torino, colazione Cenisia, aperitivo San Paolo Torino | Turkish tea Turin, aperitivo Turin, coffee Turin wifi |
| Turkish Bar Torino | Turkish Bar Turin |
| dove studiare Torino, bar per studiare Torino, studiare vicino al Politecnico, coworking Torino | study spot Turin, laptop-friendly café Turin, café with Wi-Fi near Politecnico |

**Outside the site (in order of impact)**
1. **Google Business Profile**: add the website, check the hours, main category **Bar**
   (add **Caffetteria** as a second category), add real photos (evening ones too), tick
   outdoor seating, Wi-Fi and payments, reply to every review, post now and then.
2. **Reviews**: ask happy customers in person, or put a small QR card on the counter linking to the
   Google review page (the profile has a "Ask for reviews" link). Never pay for or write reviews:
   it is against Google's rules and against EU consumer law.
3. **The same name, address and phone everywhere**: claim Restaurant Guru (it shows other
   hours), add TripAdvisor (where English-speaking visitors look), Apple Business Connect
   (Apple Maps), Bing Places, PagineGialle, Facebook and Instagram, each linking to the site.
4. **Google Search Console** and **Bing Webmaster Tools**: add the domain, submit `/sitemap.xml`.
5. **Local mentions**: Torino Segreta has written about the city's kiosks before. A short,
   friendly pitch with good photos can earn a link.

## Facts to confirm before going live

The site only says things we could find or that came from the first draft. Please check:

Confirmed by the owner on Dec 9, 2026 ("yes to all"):

- [x] Hours **08:00 to 22:00 every day** (Restaurant Guru shows longer hours: claim it and fix it)
- [x] The host is called **Mimo**
- [x] The number **391 493 0306 has WhatsApp**
- [x] Groups can have tables kept together
- [x] Menu: espresso, cappuccino, breakfast, Turkish tea, soft drinks, spritz, cocktails, beer, wine, sandwiches, snacks
- [x] Free parking, cards and contactless, Wi-Fi (password at the counter), takeaway, lit outdoor tables
- [x] The car park is right next to the bar (the "P" sign in the evening photo, and two reviews)

Still open:

- [x] Power sockets for laptops (confirmed by the owner on Dec 12, 2026): in the facts strip, the study section, the FAQ and the structured data.
- [ ] "Between Borgo San Paolo and Cenisia" is how locals would put it (and the park's name, if it has one)
- [x] The **Partita IVA** 12766630011 (given by the owner on Dec 11, 2026). Shown in the footer
  and in the structured data (`vatID`).
- [x] The **ragione sociale**: Istanbul Delal di Caliskan Ayse (from the owner, Dec 12, 2026). Shown in the footer next to the P.IVA and as `legalName` in the structured data.
- [x] The **sede legale** is the bar's own address, Via Osasco 21a (owner, Dec 12, 2026). The footer already shows it, so nothing was added.

## Panel audit (Dec 9, 2026)

Applied from the owner's Panel rule (Levesque, Wolf, Wiebe, Laja, Fogg) to the first build.

- **Levesque: PASS.** No quiz. The one ask (the group message) comes after the visitor has seen the place, and it asks only 3 things.
- **Wolf: PASS.** Speaks to the feeling found in real reviews (a calm green corner, somewhere to escape the heat, a friendly host), not to a feature list. Trust comes from the real address, phone, hours and a live open/closed badge.
- **Wiebe: PASS.** The headline is clear before it is clever. Every button says what happens ("Directions on Google Maps", "Message us on WhatsApp"), with a line under it saying what the tap does.
- **Laja: PASS.** One main action per screen (directions). No claim the page can't back up. Removed the first draft's fake "request received" confirmation, its test upload button and a broken duplicate column.
- **Fogg: PASS.** Directions and calling each take one tap. A thumb-reach bar on phones appears after the first screen. The group form writes the WhatsApp message for the visitor.

### Dec 9, 2026: real photos in the hero, and Google reviews

- **Levesque: PASS.** No new gate or step. The proof sits just before the group ask.
- **Wolf: PASS.** A real photo of the real kiosk replaces the drawing at the top. Real customers' own words, with names, build trust; the line saying the quotes are unchecked keeps it honest.
- **Wiebe: PASS.** Voice of the customer: the reviews are the copy. The heading is plain ("Cosa dice chi ci è stato"). The button says where it goes.
- **Laja: PASS.** The photo is framed, not covered with text, so the kiosk stays visible. Six quotes at most, no carousel.
- **Fogg: PASS.** Nothing new to do: reading is optional, and the main buttons have not moved.
- After the diff: removed a star-rating markup idea (against Google's rules) and kept the review card simple.

### Dec 9, 2026: study and coworking, a livelier feel, framed arches

- **Levesque: PASS.** Students and remote workers get their own section and nav link, written for them. No gate.
- **Wolf: PASS.** "Your office under the trees" sells the feeling; every claim is backed (Wi-Fi confirmed, calm from reviews, the Politecnico about 500 m away in a straight line). No sockets claim until confirmed.
- **Wiebe: PASS.** The live line says exactly how long the bar stays open today ("Open for another 6 hr 20 min").
- **Laja: PASS.** All motion is CSS or a few lines of script, no library, and it stops for anyone who turns motion off. The buttons stay the brightest thing on screen.
- **Fogg: PASS.** Nothing new to do. Hover or tap the string lights for a small reward; the timeline answers "how long can I stay?" with no effort.
- After the diff: removed the thin inner line in the photos, which fought with the new frames.

### Dec 9, 2026: Italian florals meet Turkish architecture

- **Levesque: PASS.** No new step or gate. Ornament only, around the photos and in the tile bands.
- **Wolf: PASS.** The look now says what the bar is: a Turkish kiosk in Turin. Ottoman pointed arches and an eight-pointed star meet Turin's own Liberty (Art Nouveau) flowers and Italian majolica tiles. Only secular shapes: no domes or minarets.
- **Wiebe: PASS.** One new line, true and plain: "kiosk" comes from the Turkish *köşk*, a garden pavilion. It sits under the photo, not in a heading.
- **Laja: PASS.** The flowers sit outside the photo and never cover text or buttons. The frames are light SVG, no new images. Checked on a 390 px phone: no sideways scroll.
- **Fogg: PASS.** Nothing new to do. The main buttons have not moved.
- After the diff: the menu-card tops first came out bell-shaped, so they now use the same pointed arch as the photos; the flower corners were pulled in on phones so they stay on screen.

### Dec 9, 2026: a liquid layer behind the page (removed Dec 11)

- **Levesque: PASS.** No step or gate added. A reward for curiosity that never blocks the path to directions or a call.
- **Wolf: PASS.** It gives the feeling of a hidden, magical place under an everyday surface. The imagery is decoration only, with no claims. The Arabic inscription band was cut out of the blue photo: sacred script does not belong behind a bar that serves drinks.
- **Wiebe: PASS.** No copy changes.
- **Laja: PASS.** The liquid stays under the text and buttons (checked: the buttons stay clickable through it). On the cream sections it is paler and more see-through so the writing stays readable. It loads only after the page has loaded, and only on computers with a mouse, so phone speed and the Google speed score are unchanged.
- **Fogg: PASS.** Zero effort: it answers mouse movement people already make.
- After the diff: the refraction was turned down (it broke the tiles into noise), the strokes made smaller and quicker to fade, and the stained-glass cut-out trimmed to the glass alone (the pink wall read as a red smear on the dark sections).

### Dec 9, 2026: Italian architecture on the front, liquid on phones (simplified Dec 11)

- **Levesque: PASS.** No step or gate added. Scrolling, which every phone visitor already does, is the trigger.
- **Wolf: PASS.** A clear story: an Italian surface with a Turkish soul underneath, like a Turkish bar in Turin. The front is Turin's own architecture: round Roman arches (arco a tutto sesto) with a keystone, impost blocks and a sill, a pearl moulding, Liberty flowers, and a frieze of Turin's porticoes with majolica rosettes. The Turkish tiles stay in the liquid behind. No copy changes.
- **Wiebe: PASS.** No copy changes.
- **Laja: PASS.** Phones download the liquid only after the page has loaded and the visitor scrolls, never with Data Saver or reduced motion. Phone files are about half the size (1 MB). Fainter under phone text, always under the text and buttons. Checked at 390 px: no sideways scroll.
- **Fogg: PASS.** Zero effort: it answers a motion people already make, while they make it.
- After the diff: the sill pushed into the note under the bar photo (more space added), and the impost blocks and sill stuck out 2 to 4 px on phones (made narrower there).

## Colours

Kept simple on Dec 11, 2026. Night green (`--night`) and cream paper (`--paper`) for the
sections, amber (`--amber`) only for buttons and calls to action, and one Turkish touch: a thin
İznik turquoise line (`--turq`, `#23a0a6`, *firuze*, "Turkish stone") around the arched photos.
The fuller İznik palette, keystones, flowers and tile strips of Dec 9 were taken out to make the
page lighter and faster.

Sources: [İznik pottery (Wikipedia)](https://en.wikipedia.org/wiki/Iznik_pottery), [V&A İznik tiles](https://www.vam.ac.uk/shop/exhibition-ranges/constantinople-to-istanbul/red-flower-ceramic-iznik-tile-173521.html), [The Met](https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-five/chapter-two/featured-works-of-art/image-26), [Go Türkiye: çini](https://goturkiye.com/blog/cini-tradition).

### Dec 9, 2026: Turkish tile colours on the Italian architecture

- **Levesque: PASS.** Colour only. No step or gate added.
- **Wolf: PASS.** The Turkish soul now shows on the Italian surface, in real İznik colours (cobalt, turquoise, bole red, emerald, white, Ottoman gold). Heritage, not a claim. No copy changes.
- **Wiebe: PASS.** No copy changes.
- **Laja: PASS** with one condition, kept: the tile colours sit on thin lines and small ornaments only, never on text or buttons. Amber stays reserved for the calls to action, so they stand out more than before (the decoration used to be amber too).
- **Fogg: PASS.** Nothing new to do. CSS and SVG only, no new downloads.
- After the diff: every line checked against the five. The strip under the menu cards stayed (it is the same tile colours on the same arched shape). Checked at 390 px: no sideways scroll; all interaction, clock and liquid checks pass.

### Dec 11, 2026: simpler and faster, liquid removed, P.IVA, turkishbartorino.it

The owner found the liquid "too much" and asked for a simpler, very fast site that ranks in
Italian searches.

- **Levesque: PASS.** The path is unchanged: see the place, then directions, call or the group
  message. Fewer things compete with it. No new step or gate.
- **Wolf: PASS.** Calm beats busy for a quiet green corner. The real photos now carry the feeling,
  and the P.IVA in the footer is a trust signal Italian visitors look for. No invented claims.
- **Wiebe: PASS.** Copy unchanged except the Italian title and description, rewritten the way
  Italians search ("bar all’aperto", "Borgo San Paolo", "Via Osasco 21a", "tè turco", "studiare").
  Nothing claims or promises a ranking.
- **Laja: PASS.** Clearer hierarchy, less noise: one accent colour for actions, one thin line for
  decoration. The page went from 124 KB to 68 KB of HTML, with one 17 KB font instead of four.
- **Fogg: PASS.** Less to download means the buttons are usable sooner on a slow phone. Every
  action is still one tap and in thumb reach.
- After the diff: removed the leftover hero lights script, unused keyframes and tile variables, and
  the italic font (nothing used it any more). Checked at 390 px: no sideways scroll; the open/closed
  badge, study timeline, menu, map and WhatsApp form all work in Italian and English.

### Dec 11, 2026: five real photos after the menu

The owner sent five photos: the view from the counter, spritz, cocktails, toasties and tea.

- **Levesque: PASS.** No new step or gate. The photos answer "what will I get?" right after the
  menu, before the reviews and the group form.
- **Wolf: PASS.** Real drinks and food from the bar build appetite and trust more than drawings.
  Every description says only what is in the photo; the teabag tea is not called Turkish tea.
- **Wiebe: PASS.** The gallery title names what people search for and can see ("Spritz, toast e
  tè sotto gli alberi"). The menu note adds "Toast", which the photo proves.
- **Laja: PASS.** Photos next to the menu they show. They load only when scrolled to, at phone
  sizes (10 to 31 KB each on a phone). No slider, no pop-up.
- **Fogg: PASS.** Nothing to do but look. The buttons have not moved.
- After the diff: camera data stripped from the files (no location in any of them; number
  plates in the street photo are not readable). The tea and cocktail photos were cropped too
  high on computers, so `pos` was added; two cream sections in a row left a double gap, now closed.

### Dec 11, 2026: real photos on the coffee and aperitivo cards

The owner asked for the spritz photo on "Aperitivo sotto le lucine" and the coffee photo on
"Caffè e colazione", instead of the drawings.

- **Levesque: PASS.** No new step or gate. Each card now shows what it offers.
- **Wolf: PASS.** The owner's own photos of the real drinks build appetite and trust. The cups
  photo has a neutral description ("hot drinks in Kimbo cups") because the tags show teabags, so
  the hidden text claims nothing the photo cannot back up.
- **Wiebe: PASS.** No card copy changed. The gallery title now matches what is left in it
  ("Cocktail, toast e tavolini sotto gli alberi").
- **Laja: PASS.** Each photo sits on the card it illustrates and leaves the gallery, so nothing
  repeats. All three card pictures share one shape (4:3), so the cards line up.
- **Fogg: PASS.** Nothing new to do. The buttons have not moved.
- After the diff: the photo cards first grew taller than the drawing card (fixed with one shared
  shape), and three photos left gaps in the old gallery grid (now three tall photos side by side,
  the first full width on phones). The Turkish tea card keeps its drawing until there is a real
  photo of Turkish tea.

### Dec 12, 2026: power sockets for laptops

- **Levesque: PASS.** No new step. Answers what students and remote workers ask before coming.
- **Wolf: PASS.** A true, owner-confirmed fact that removes a worry; it says sockets, not "a socket at every table".
- **Wiebe: PASS.** Plain words where people look: the facts strip, the study section and a new FAQ ("Ci sono prese per caricare il portatile?").
- **Laja: PASS.** Added inside existing blocks; no new section.
- **Fogg: PASS.** Nothing new to do.
- After the diff: checked at 390 px, the longer facts item still fits; no other changes.

### Dec 12, 2026: ragione sociale in the footer

- **Levesque: PASS.** No change to the path to directions, a call or WhatsApp.
- **Wolf: PASS.** The registered name next to the P.IVA shows a real, registered business.
- **Wiebe: PASS.** The exact legal name, nothing added.
- **Laja: PASS.** One footer line, no new section.
- **Fogg: PASS.** Nothing new to do.
- After the diff: checked at 390 px on / and /en/, the footer line fits; no other changes.

### Dec 12, 2026: price list with allergens under the menu cards
- **Levesque: PASS.** No quiz, gate or flow change; the menu section simply answers "how much?".
- **Wolf: PASS.** Real prices from the chalkboards and allergens confirmed by the owner build trust; no urgency or offers.
- **Wiebe: PASS.** Plain heading "Listino prezzi" / "Price list"; the note says where the numbers come from and what to do if unsure.
- **Laja: PASS.** Prices are what visitors look for after the cards, so they sit right below them; compact rows, numbers aligned, no new clicks.
- **Fogg: PASS.** Nothing to do: read and go.
- Data: `menu.json` is a copy of venue-kit's `clients/turkishbar/menu.seed.json`; change both together. `check.mjs` fails if an item lacks a price or an allergen answer, or if a page shows fewer rows than the file.
- After the diff: checked at 390 px (/) and 1280 px (/en/): no sideways scroll, no script errors. Adds a schema.org `Menu` to the JSON-LD.

### Dec 12, 2026: the redesign (garden bar at night), built to rank in Torino
The owner sent a design brief taken from another bar's site, for the look only. Everything shown is
Turkish Bar's own: real photos, prices, hours, reviews and facts. Parts of the brief that would need
invented content were cut: events, a crowd meter, capacities and minimum spends, gift cards, a
newsletter, job and contact forms, a "secret menu", a cheers counter, and a fake open/closed test switch.
- **Levesque: PASS.** No quiz or gate. The only asks are optional and come after the visitor has seen
  the place: the group message (name and day, the rest optional) and the "round" (never sent anywhere).
- **Wolf: PASS.** The feeling comes from real things: the evening photo, the host's name, reviews copied
  word for word with their labels, a live open/closed badge. No urgency, offers or claims.
- **Wiebe: PASS.** The headline says what it is and where ("il bar all'aperto sotto gli alberi di
  Torino"). Buttons say what happens ("Guarda menu e prezzi", "Come arrivare", "Scrivici su WhatsApp").
  The round says plainly it is not an online order.
- **Laja: PASS.** One main action per screen; the first screen holds what people search for (what,
  where, open now, menu, directions). Section headings carry the searches: "Menu e prezzi del Turkish
  Bar", "Studiare e lavorare all'aperto a Torino". Removed the floating accessibility button that covered
  the open/closed badge on phones (now in the menu bar).
- **Fogg: PASS.** Directions and calling take one tap. Menu filters are one tap each and show "Togli i
  filtri" when nothing matches. The group form writes the WhatsApp message for the visitor.
- Search: the page is rendered to HTML at build time with the whole menu showing, so every price is in
  the page; title, description, canonical, hreflang, JSON-LD (BarOrPub with Menu) and llms.txt are
  unchanged. `check.mjs` now also fails if the page was not rendered, if any menu item is missing from
  the HTML or if the app script is missing.
- After the diff: checked at 390 px (/) and 1280 px (/en/): no sideways scroll, no console errors or
  warnings, 34 clicks and keys tested (menus open and close with Escape, focus goes back, the page behind
  a panel cannot be reached, tabs, search, filters, round and split, gallery with arrow keys, form errors,
  accessibility settings saved on the device).

### Dec 12, 2026: the "round" removed (owner's request)
The owner asked to remove the option that looked like ordering online: no more "add to round" buttons,
bill pill or round drawer. The menu only shows prices and allergens.
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** One less optional step, no confusion about ordering online, less clutter on each item.

### Dec 12, 2026: live menu from the WhatsApp editor, sold-out tag, live Google reviews
The menu, hours and special days now come from the venue database that the owner edits on WhatsApp
(`liveData` in site.config.json, read by `src/live.mjs` at each build). After every WhatsApp change the
Worker asks Vercel to build again. If the database does not answer, the build uses menu.json and
site.config.json as before. The reviews carousel asks the Worker for the latest Google reviews on each
visit (`liveReviews`); nothing is stored, and if Google does not answer the built-in excerpts stay.
- **Levesque PASS:** no new step; the path stays directions, call, WhatsApp.
- **Wolf PASS:** fresh, real reviews with the authors' names linked, as Google asks; a sold-out tag saves a wasted trip.
- **Wiebe PASS:** "Esaurito" / "Sold out"; the rating line only repeats Google's figures; the note says where reviews come from.
- **Laja PASS:** same section and carousel, nothing new on screen when there is no live data.
- **Fogg PASS:** nothing new to do for visitors.
- After the diff: removed a line-through on sold-out prices (it looked like a discount); the header stars
  now follow the live rating instead of always showing five; fixed live placeholders that the build was
  filling with the old figures. Checked in a browser at 390 px with live and with failed reviews: no
  console errors.

### Dec 13, 2026: small price board removed, new "The bar" headline (owner's request)
The six-price chalkboard card could be read as the whole menu, so it is gone; the full menu is the one
place with prices. The headline "Niente formalità. Solo buona compagnia." becomes the owner's own line
"Che sia la pausa caffè o l’ora dello spritz, qui puoi godertela." (EN: "Coffee break or spritz time,
this is the place to enjoy it.").
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** No partial price list to mislead, the owner's words, less on screen.
- After the diff: removed the board's now-unused styles and copy.

### Dec 13, 2026: "Parco Braccini" named in the copy (owner's request)
The owner confirmed the bar sits in Parco Braccini. The name is added, in both languages, to the hero
lead, the meta description, the "where are you" FAQ answer and the tables fact. No new blocks.
- **Levesque: PASS** (flow unchanged). **Wolf: PASS** (a landmark locals know builds trust).
  **Wiebe: PASS** (the words people search with). **Laja: PASS** (no new elements). **Fogg: PASS** (no added effort).
- After the diff: nothing habit-only to strip.

### Dec 13, 2026: the menu on its own page, for phones (owner's request)
`/menu/` and `/en/menu/`: one column, large type, dark text on a light background (readable outdoors in
the sun), section buttons that stay at the top, allergens written as words, the hours, and call /
WhatsApp / directions at the end. No JavaScript, about 15 KB, so it opens at once on a weak signal. It
is the page to put behind a QR code on the tables. The main page's menu section links to it.
- **Levesque: PASS.** One job per page: read the menu. No gate, no extra step.
- **Wolf: PASS.** Calm and clear. Allergens in plain words show care, and the note gives the source (the owner).
- **Wiebe: PASS.** Labels name what you get ("Menu e prezzi", "Chiama"), and the EN page says what to ask for in Italian.
- **Laja: PASS.** Price is the second thing the eye meets on every row, sections can be reached in one tap, and nothing competes with the list.
- **Fogg: PASS.** No search box or filters to learn: scroll or tap a section. The page answers before the visitor has to think.
- After the diff: no habit-only additions found. Checks now cover both menu pages (every item, no dashes, no scripts, sitemap, llms.txt).

### Dec 14, 2026: "Long drink" renamed "Cocktail" (owner's request)
Menu data only, same price and allergens, in menu.json and the venue database seed.
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** The word customers use; nothing else changes.

### Dec 15, 2026: the bar photos turn by themselves, plus a Christmas photo (owner's request)
The pile of Polaroids in "Il bar" did nothing on a phone: only the top photo can be tapped, and tapping
it brought it to the front, where it already was. Now a tap on the top photo shows the next one, the
pile turns by itself every 4.5 seconds, and a pause button stops it. It stays still when reduced motion
is on, while the mouse is over it, and when the tab is hidden. New photo `natale.jpg` (the owner's own),
first in the pile and in the gallery.
- **Levesque: PASS.** No gate or step added; it shows the place before the visitor decides to come.
- **Wolf: PASS.** Real photos of the bar and a real seasonal moment; nothing staged or claimed.
- **Wiebe: PASS.** Labels say what happens ("Tocca per la foto successiva", "Ferma le foto").
- **Laja: PASS.** Slow automatic turning with a visible pause (WCAG 2.2.2), pauses on hover; the photos are not where the key facts live, so nothing important hides behind the rotation.
- **Fogg: PASS.** Zero effort to see all the photos; one tap for the next.
- After the diff: no habit-only additions found. Remove or move `natale.jpg` after the holidays (edit STACK in Vibe.tsx and site.config.json).

### Dec 15, 2026: new hero photo, the kiosk at night (owner's request)
`chiosco-sera.jpg` replaces `dehors-sera.jpg` as the hero background (the old one moves to the gallery).
Same overlays, text and buttons; only the photo changes. Its chalkboard prices match the menu.
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** A real, current photo of the place itself makes the first
  screen more trustworthy and recognisable on arrival; no copy, flow or hierarchy changes.

### Dec 15, 2026: Christmas photos in the pile, swipe works, `tavolini.jpg` removed (owner's request)
The photo pile in "Il bar" now shows only the four Christmas photos (`natale.jpg` to `natale-4.jpg`; the
three new ones stay out of the gallery). Swiping left or right on a phone now changes the photo (a
vertical drag still scrolls the page); arrow keys work too. `tavolini.jpg` is deleted; the groups
carousel's first slide uses `te-tavolino.jpg` (tables under the awning and the trees).
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** Real, current photos; the gesture people expect now
  works (Fogg: less effort); no copy, flow or hierarchy changes.
- After the diff: no habit-only additions found. After the holidays, set STACK in Vibe.tsx back to
  everyday photos.

### Dec 15, 2026: swipe animation, automatic seasonal photos, two new photos (owner's request)
The top photo now follows the finger, flies off to the side on release (springs back if the drag is
short), and the next one shows; taps, arrow keys and the automatic turn use the same throw. With reduced
motion it changes without movement. From 7 January to 30 November the pile shows the everyday photos
(new `vetrina-sera.jpg` and `bottiglie.jpg`, plus `drink-tavolino.jpg`, `cocktail.jpg`, `toast.jpg`)
and the Christmas photos leave the gallery; they come back every 1 December. The browser checks the
date, so no rebuild is needed.
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** The gesture behaves as people expect (Fogg), photos stay
  current and real (Wolf), no copy, flow or hierarchy changes.
- After the diff: no habit-only additions found.

### Dec 15, 2026: photo pile turns every 2.5 seconds (owner's request)
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** Timing only; the pause button, hover pause and reduced motion still stop it.

### Dec 15, 2026: cocktail list from the chalkboard (owner's request)
- **Levesque: PASS.** Its own "Cocktail" tab lets evening visitors go straight to drinks.
- **Wolf: PASS.** Only names from the bar's own board; the three starred items left out; no invented descriptions.
- **Wiebe: PASS.** Names as people order them; no new copy.
- **Laja: PASS.** Spritzes first, and the generic "Spritz" and "Cocktail" lines are replaced, not duplicated. "Birra, vino e drink" becomes "Birra, vino e liquori".
- **Fogg: PASS.** Uses the existing tabs, search and filters.
- Prices: the board has none, so spritzes use the main board's Spritz price (EUR 5) and the rest its Cocktail price (EUR 6). Allergens: the owner's answer for Spritz/Cocktail (12); Piña Colada: sulphites (12) confirmed by the owner the same day; milk shows "Latte: chiedi al personale" (`askAbout` in menu.json) until confirmed. Prices confirmed by the owner.

### Dec 15, 2026: brighter Christmas toast photo (owner's request)
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** Same scene and same alt text, now a sharper, brighter shot from the owner; it replaces `natale.jpg` in place.

### Dec 15, 2026: new hero photo with the lit "Turkish Bar" sign (owner's request)
- **Levesque, Wiebe, Fogg: PASS.** Photo only; no copy or flow change.
- **Wolf: PASS.** The owner's own kiosk photo; the lit name sign tells visitors at once they found the right place.
- **Laja: PASS.** Framed at 50% 22% so the sign shows above the headline on desktop; on phones the sign sits under the dark overlay behind the text.

### Dec 15, 2026: daytime hero photo for the afternoon look (owner's request)
- **Wolf: PASS.** The owner's real daytime photo of the kiosk; the afternoon look now shows the bar as people see it at that hour.
- **Laja, Wiebe, Levesque: PASS.** Same layout and copy; only the photo changes.
- **Fogg: PASS.** It switches by itself (afternoon 08:00 to 17:00 Rome time) and with the existing Pomeriggio / Sera toggle; the evening photo still loads first, the day photo fades in.
- `site.config.json` "heroDayPhoto": "chiosco-giorno.jpg" (kept out of the gallery, same framing as the evening photo so the switch lines up).

### Dec 15, 2026: whole hero photo on phones (owner's request)
- **Laja: PASS.** On phones the photo shows whole at its own 4:3 shape across the top, fading into the page, with the headline below it on a dark background (better contrast than text over the photo). Tablets and computers keep the full-screen photo.
- **Wolf: PASS.** Visitors see the whole kiosk (sign, windows, chalkboard), so they recognise it on arrival.
- **Levesque, Wiebe, Fogg: PASS.** No copy or flow change; the day and evening switch works the same.

### Dec 15, 2026: fixes from the HOTH SEO audit (grade A)
- **Day hero photo alt text:** the daytime photo now has its own description (it was empty); hidden from screen readers only while the evening look shows.
- **Photo caching:** photo addresses carry a fingerprint (`?v=...` from `build.mjs`), so they are cached for a year (`vercel.json`); a replaced photo gets a new address and shows at once. Plain addresses (og:image, schema) keep the 7-day cache.
- **Photo weight:** `chiosco-giorno.jpg` and `chiosco-sera.jpg` recompressed under the 450 KB limit.
- **Visitor statistics:** Vercel Web Analytics script added (cookieless, free on the current plan). It starts counting once Analytics is switched on in the Vercel project.
- Not changed, on purpose: inline styles (React's photo framing and animation values; no speed cost), keyword table (the copy is written for people), social profile links, Facebook Pixel and SPF (need the owner).
- **Panel: PASS for all five.** No copy, layout or flow change.

### Dec 16, 2026: whole hero photo on computers too (owner's request)
- **Laja: PASS.** Computers now match phones: the photo shows whole (4:3) on the right half, with no dark wash over it, and the text sits on the plain dark background on the left. Tablets use the phone layout (photo on top). A soft fade on the photo's left edge joins it to the page.
- **Wolf: PASS.** The real kiosk is clearly visible, so visitors recognise it.
- **Levesque, Wiebe, Fogg: PASS.** No copy or flow change; the day and evening switch works as before.

### Dec 16, 2026: Piña Colada milk line removed (owner's answer)
- The owner checked: it is made with "latte di cocco" (coconut milk), not cow's milk. Coconut is not one of the 14 EU allergens, so the item shows sulphites (12) only.
- **Panel: PASS for all five.** A confirmed fact replaces an open question.

### Dec 16, 2026: thank-you page for reviews, and a nicer menu page (owner's request)
- New page `/recensione/` (Italian) and `/en/review/` (English), for the table QR codes and NFC cards. Two buttons only: "Scrivi una recensione su Google" (opens the owner's Google review form, `googleReviewUrl` in `site.config.json`) and "Guarda il menu e i prezzi". Not in the sitemap and set to noindex: it is for people at the bar, not for search.
- **Levesque: PASS.** One clear next step, everyone gets the same ask. No star picker or "were you happy?" question first: filtering unhappy guests away from Google ("review gating") breaks Google's rules, and the page says critical reviews help too.
- **Wolf: PASS.** Warm thank-you first, then the owner's real promise (we read every review and reply to each one, it means a lot to a small bar). Tea glass, stars and park colours match the site; no invented numbers or urgency.
- **Wiebe: PASS.** Headline asks the question guests already have in mind ("Com’è andata al Turkish Bar?"). Buttons say exactly what happens, with a small line under each (opens Google Maps; coffee, Turkish tea, cocktails and toast).
- **Laja: PASS.** Both buttons show on the first phone screen (checked on an iPhone 13 size). The review button is the bright one; the menu button is quieter. The three promise chips sit under the buttons, so nothing pushes them down.
- **Fogg: PASS.** One tap to Google; no forms, no sign-in on our side, no JavaScript, so it opens at once on bar Wi-Fi or mobile data.
- **Menu page:** the site's own fonts (Fraunces and Plus Jakarta Sans), a dark top band with the animated tea glass, each section as a card with a number and a hand-drawn underline, dotted lines from each item to its price, prices in soft pills, a highlight when a section chip is tapped, gentle reveal as you scroll, and a "Ti è piaciuto?" review card at the end. Still no JavaScript, still dark text on a light background for reading outdoors. All motion stops for people who ask their phone for less motion.
- Stripped after the diff: a repeated "Turkish Bar · Parco Braccini" eyebrow on the menu page (the place line already says it).

### Dec 16, 2026: review page buttons on the first screen of every phone (owner's request)
- The owner found people had to scroll to reach both buttons and did not like the drawings. Removed above the buttons: the tea glass, the five stars, the falling leaves, the "Grazie della visita" label and the three promise badges. The tea glass and stars are also gone from the menu page.
- The top is now only the headline ("Grazie della visita!") and one line ("Leggiamo ogni recensione e rispondiamo a tutte: per noi valgono tantissimo."), then the two buttons. Narrow and short screens get smaller icons, no arrow circle and tighter spacing.
- Checked with the browser bars showing: both buttons fully visible on an old iPhone SE (320 x 460), iPhone SE 2/3 (375 x 548), small Android (360 x 560) and iPhone 13/14 (390 x 664), in Italian and English.
- **Laja: PASS.** Both actions visible with no scrolling on every size tested; the review button is still the brightest thing on the page.
- **Fogg: PASS.** Zero scrolling, one tap.
- **Wiebe: PASS.** Short headline, one supporting line that keeps the owner's promise (we read every review and reply to each), button labels unchanged.
- **Wolf: PASS.** The thank-you and the promise stay; the "critical reviews help too" line and "Grazie di cuore" sit under the buttons.
- **Levesque: PASS.** Same ask for everyone, no rating filter.

### Dec 16, 2026: text size that really grows, and an accessibility button people can see (owner's request)
- **Problem:** "Larger text" only added 12.5% (body text 14px to 15.75px), too little to notice. The accessibility button was a small grey icon with no words.
- **Text size now has three steps:** Normale, Grande (+25%, body text 17.5px) and Molto grande (+50%, body text 21px), picked with three large "A" buttons in the panel. The choice is saved on the device and applied before the page draws (tiny script in `<head>`), so nothing jumps. Anyone who had the old switch on gets "Grande".
- **Button:** cream pill with an amber ring in the top bar, wheelchair icon plus "Aa" on phones and "Accessibilità" / "Accessibility" on wider screens. The top bar keeps its normal size when text grows, so the menu button never leaves the screen.
- **Menu page (`/menu/`, no JavaScript):** a "Testo: A A A" picker at the top does the same three sizes with plain HTML and CSS (not saved between visits, since the page has no script).
- **Layout fixes so big text never makes the page wider than the phone:** grid columns can shrink, the review and group photo controls wrap, the "today" timeline keeps 00:00, 12:00 and 24:00, opening hours stack under each day, and on `/menu/` prices drop under long names and the Call / WhatsApp / Directions buttons stack. Checked on iPhone SE, iPhone 13, Pixel 5, Galaxy S9+ and iPad at all three sizes, in both languages: no sideways scrolling anywhere.
- **Fogg: PASS.** One tap on a labelled button, one tap on a big "A".
- **Laja: PASS.** The button is the second brightest thing in the top bar after the main call to action; nothing else moves.
- **Wiebe: PASS.** Plain labels: "Grandezza del testo", "Normale / Grande / Molto grande".
- **Wolf, Levesque: PASS.** No change to copy, offers or flow.

### Dec 24, 2026: a real loyalty card, ready for Google Wallet and Apple Wallet (owner's request)
- **Problem:** the demo card kept its stamps on the customer's phone, and the counter PIN and the "add a stamp" link were printed on public pages, so anyone could give themselves free drinks.
- **Now:** `/club/` and `/en/club/` make a card with one tap. Stamps live on the venue server (`clubApi` in `site.config.json`) and only a linked counter phone can add them. The card shows a QR code that leads to `/banco/` (a redirect in `vercel.json`). Wallet buttons appear by themselves when the server says a wallet is ready; test them at `/club/?prova=1`.
- `/loyalty/` is now a plain guide for the bar: link the counter phone, stamp, publish an offer, links for NFC and QR codes, print files, wallet setup. The PIN, stamp link and simulators are gone, and `check.mjs` refuses to build if they come back.
- **Publish the venue server (venue-kit) before this site:** the page needs its `/api/club` and `/banco`.
- **Levesque: PASS.** Micro-commitment: one tap, no form; the phone type picks the wallet.
- **Wolf: PASS.** Leads with the free sixth drink, the real photo and the owner's card design; the offer line shows only when there is a real offer.
- **Wiebe: PASS.** One promise ("5 drink, il 6° lo offriamo noi"), a button that says what happens ("Attiva la mia card"), one short line per step.
- **Laja: PASS.** One main button, on the first screen at 320 x 460, 375 x 548, 360 x 560 and 390 x 664 in both languages.
- **Fogg: PASS.** One tap to join, one QR code to show, no app and no sign-up.
- Stripped after the diff: the name form, the photo switch, the "today's offers" promise on the review page button.

### Dec 24, 2026: Google's own wallet button on the loyalty card
- Google's rules ask for its own button, never a home-made one, at least 48 high with 8 of clear space. The Android button now uses the official Italian and English artwork (`public/club/google-wallet-*.svg`, from developers.google.com/wallet, do not edit). Shown only when Google Wallet is ready. The iPhone button stays plain text until there is an Apple membership.
- **Levesque: PASS.** Same single tap; the phone type picks the wallet.
- **Wolf: PASS.** A button people already know and trust.
- **Wiebe: PASS.** Google's own words in each language name the wallet.
- **Laja: PASS.** It replaces a button and adds nothing; "Preferisco la card qui sul sito" stays quieter under it.
- **Fogg: PASS.** No extra step, still on the first screen at 320 x 460.

### Dec 24, 2026: the VIP button on the NFC page adds the card at once (owner's request)
- The gold button on `/recensione/` and `/en/review/` now opens `/club/?add=1`: the card is made straight away and, once the wallet keys are in, Google or Apple Wallet opens by itself. Before, people had to tap "Attiva la mia card" on a second screen. Someone who already has a card just sees it.
- **Levesque: PASS.** The tap on "VIP Club" is the yes; no second question.
- **Wolf: PASS.** They land on their own card, with the real photo.
- **Wiebe: PASS.** Same words; the button now does what it says.
- **Laja: PASS.** One screen and one tap fewer; the three buttons keep their order and look.
- **Fogg: PASS.** One tap from the table to the card.

### Dec 24, 2026: stamps with two NFC taps, no codes (owner's request)
- The customer taps "Chiedi il timbro" on their card. The staff tap the **admin NFC card** with their phone: that is the OK and the stamp arrives by itself. Two customers waiting: the staff pick one. The QR code is folded away as a backup. The secret link for the admin card comes from the robot (BANCO) and is never in this repository or on a page; `check.mjs` refuses it.
- Works the same on iPhone, without Apple Wallet. The page now talks to `/api/club/` on our own address (`vercel.json` passes it on to the venue server), so the server can keep the card in a cookie: iPhones forget what a page saves by itself after about a week.
- The repeated checks for a new stamp go straight to the venue server, not through Vercel: many phones on the bar's Wi-Fi could look like an attack and get Vercel's "verifying your browser" page. If that page ever answers, the card uses the server directly.
- **Publish venue-kit first:** the page needs its `ask` and `mine`.
- **Levesque: PASS.** Micro-commitment: one clear request, at the moment the drink is in hand.
- **Wolf: PASS.** The customer sees that the bar is about to answer, then sees the stamp land on their own card.
- **Wiebe: PASS.** Buttons say what happens: "Chiedi il timbro", "Chiedi il drink gratis".
- **Laja: PASS.** One main button on the card; the QR code and its instructions leave the main view.
- **Fogg: PASS.** One tap each side. Only two customers at once needs a choice.
- Stripped after the diff: the second customer link on `/loyalty/`, the "open the counter page" button.

### Dec 24, 2026: Italian wording (owner's request)
- The loyalty texts read like a translation. Rules from now on: the customer's card is "tessera", "card NFC" means only the bar's admin card; "bevanda", never "drink" (in Italian that is an alcoholic cocktail); you "ricevi" a stamp. Smaller fixes on the home page ("Il bar del quartiere", "Siete in tanti? Scriveteci prima.").
- The printed card says the same as the page and no longer promises Happy Hour alerts. Its words live in `tools/print_card.py`.
- **Levesque: PASS.** Same single path; one word per thing.
- **Wolf: PASS.** Sounds like a neighbourhood bar in Torino, which builds trust.
- **Wiebe: PASS.** The customers' own words; buttons still say what happens.
- **Laja: PASS.** Nothing added; "Ti mancano 4 timbri" says what is left more clearly than "Mancano 4 drink".
- **Fogg: PASS.** No extra step; buttons stay on the first screen from 320 x 460 up.

### Dec 24, 2026: the free drink is any drink
- The free sixth drink can be **any drink**, cocktails included (owner's decision). Said on the customer page (IT and EN) and in the bar's guide.
- **Levesque, Wolf, Wiebe, Laja, Fogg: PASS.** It answers a doubt in one phrase, true and specific; no new element or step.

### Dec 31, 2026: the tap page becomes the bar's little app (owner's request)
The owner sent a video of another café's NFC page and asked for the same ideas in our own theme. Only the ideas and the layout were used: the photos, logo, colours and words are the bar's own.
- `/recensione/` and `/en/review/` now show the kiosk photo (day or night), the round logo, one white card for the Club VIP and three rows: Google review, menu, suggestion box.
- "Entra nel Club VIP" opens a sheet where the card is built piece by piece in about 2.6 seconds. "Chiedi il timbro" is on this page too; `/club/` keeps the QR code, the data and the delete button. Both pages use the same code, `src/clubCore.mjs`.
- The suggestion box sends an anonymous message to the Telegram robot chat (venue-kit, `{do:"say"}`). Nothing is stored. If it fails, the text stays in the box and WhatsApp is offered.
- Snow from December to February, small warm lights the rest of the year. Off for people who ask for less motion.
- **Levesque: PASS.** The page changes with the visitor: newcomers see the offer, members see their stamps and what is missing. **VETO** on the name, email and birthday form in the video: our card needs none of it.
- **Wolf: PASS.** The real kiosk and logo come first, then one friendly offer. The Google review and the suggestion box are shown to everybody, side by side: unhappy customers are never steered away from Google.
- **Wiebe: PASS.** Every button says what happens. "Anonimo" is written only because it is true: the server passes on no name, number or address.
- **Laja: PASS.** One big button, then three plain rows, all on the first screen from 320 x 460. **VETO** on Sudoku and on an 8 second card animation.
- **Fogg: PASS.** Joining and asking for a stamp take one tap each without leaving the page, and a stamp that lands gets a small celebration. **VETO** on a "Connect to Wi-Fi" button: a website cannot join a network, so one line says to ask for the password.
- Checked after the diff. Stripped: snow over the cards, logo and name; "lo legge solo il bar" (we cannot promise who reads the chat); a separate thank-you headline.

### Dec 31, 2026: Gem Jar on the tap page (owner's request)
- Last row on `/recensione/` and `/en/review/`: "Gioca a Gem Jar" / "Play Gem Jar". The owner's own game opens over the page, with the bar's logo, the stamp news and a close button on top.
- **The game is not copied here.** It opens from its own live address (https://sinadehesh.github.io/Happy-Fruit-merge/gems/), so every new version appears by itself. The first try passed it through this site (`/gioco/`): about 100 files each time, and in the live test Vercel's protection then blocked the test computer for the whole site. On the bar's shared Wi-Fi that could hit customers, so the game's files must not go through this site.
- It loads only after a tap (about 2 MB) and is removed when closed, which also stops its music. It saves itself. Safari on iPhone may forget the progress once it is fully closed, because the game sits inside another website's page.
- **Levesque: PASS.** After the three things the bar needs, asks for no data, and fills the wait between "Chiedi il timbro" and the staff's OK.
- **Wolf: PASS.** Waiting becomes a small pleasure; the bar's logo and name stay on top.
- **Wiebe: PASS.** The button says what happens, the line under it says why now. No prize is promised, because there is none.
- **Laja: PASS.** Last row, never competing with the card, the review or the menu. All five rows fit on the first screen from 320 x 460 (photo and gaps are a little smaller).
- **Fogg: PASS.** One tap to play, one tap or a pull down to come back; a stamp that lands during the game is announced on top.
- Checked after the diff. Stripped: a loading message (the game has its own).
