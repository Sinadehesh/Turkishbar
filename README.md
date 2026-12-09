# Turkish Bar Torino: the website

The website for **Turkish Bar**, the open-air kiosk bar at Via Osasco, 21a, 10141 Torino.
It has one page in Italian (`/`) and one in English (`/en/`), and it is built to show up when
people search for bars in Torino or Turin.

- Fast: no frameworks, no tracking, no cookies. Fonts are on our own server, so there's no
  Google Fonts privacy problem under EU rules. Google Maps only loads if the visitor taps "Show the map".
- Looks good before any photos: an illustrated night scene (the kiosk, the trees, twinkling
  string lights) and drawn drinks. Real photos replace the drawings once they are added.
- Live "Open now · closes at 22:00" badge, always in Turin time, wherever the visitor is.
- Group requests become a WhatsApp message to the bar. Nothing is stored and nothing is faked.

## Change something

| To change | Edit | Then |
|---|---|---|
| Opening hours, phone, host name, P.IVA, Instagram/Facebook links | `site.config.json` | `node build.mjs && node check.mjs` |
| Any words on the site (Italian and English side by side) | `src/content.mjs` | same |
| Colours, spacing, fonts | `src/styles.css` | same |
| Photos | drop files into `public/foto/` (names below) | same |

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
| `dehors-sera.jpg` | The tables in the evening with the lights on (landscape) | Full-screen at the top, and the link preview on WhatsApp/Facebook |
| `chiosco-giorno.jpg` | The kiosk by day among the trees (portrait works best) | The arch in "Il bar" |
| `te-turco.jpg`, `caffe.jpg`, `aperitivo.jpg`, `tavolini.jpg` | Close-ups and details | Photo gallery (appears once there are 2 or more) |

Any photo that is missing is simply left out, and the drawings stay.

## Go live (free)

1. Sign in at vercel.com with GitHub. Click **Add New → Project**, pick **Sinadehesh/Turkishbar**,
   then click **Deploy**. `vercel.json` already holds every setting.
2. Buy the domain (about €10 a year: `turkishbartorino.it` was not found as registered on
   Dec 9, 2026). In Vercel: **Project → Settings → Domains → Add**, then follow the DNS steps.
3. If you use a different address, change `siteUrl` in `site.config.json` first. Every
   canonical link, language link and the sitemap use it.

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
- Sitemap with both languages, robots.txt, share image, icons, a fast page (about 22 KB zipped).
- Name, address and phone written the same way everywhere (Google checks this).

**Searches to aim for**

| Italian | English |
|---|---|
| bar Via Osasco, bar Borgo San Paolo, bar Cenisia | bar in Turin San Paolo, Turin outdoor bar |
| bar all'aperto Torino, chiosco Torino, bar con dehors Torino | open-air bar Turin, kiosk bar Turin |
| tè turco Torino, colazione Cenisia, aperitivo San Paolo Torino | Turkish tea Turin, aperitivo Turin, coffee Turin wifi |
| Turkish Bar Torino | Turkish Bar Turin |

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

- [ ] Hours **08:00 to 22:00 every day** (Restaurant Guru shows 07:00 to 23:30 Mon to Thu and 07:00 to 01:00 Fri to Sun)
- [ ] The host is called **Mimo** (it comes from a public review; leave `hostName` empty to remove the line)
- [ ] The number **391 493 0306 has WhatsApp**
- [ ] Groups can have tables kept together
- [ ] Menu: espresso, cappuccino, breakfast, Turkish tea, soft drinks, spritz, cocktails, beer, wine, sandwiches, snacks
- [ ] Free parking nearby, cards and contactless, Wi-Fi (password at the counter), takeaway, lit outdoor tables
- [ ] "Between Borgo San Paolo and Cenisia" is how locals would put it (and the park's name, if it has one)
- [ ] The **Partita IVA**, which Italian law asks businesses to show on their website

## Panel audit (Dec 9, 2026)

Applied from the owner's Panel rule (Levesque, Wolf, Wiebe, Laja, Fogg) to the first build.

- **Levesque: PASS.** No quiz. The one ask (the group message) comes after the visitor has seen the place, and it asks only 3 things.
- **Wolf: PASS.** Speaks to the feeling found in real reviews (a calm green corner, somewhere to escape the heat, a friendly host), not to a feature list. Trust comes from the real address, phone, hours and a live open/closed badge.
- **Wiebe: PASS.** The headline is clear before it is clever. Every button says what happens ("Directions on Google Maps", "Message us on WhatsApp"), with a line under it saying what the tap does.
- **Laja: PASS.** One main action per screen (directions). No claim the page can't back up. Removed the first draft's fake "request received" confirmation, its test upload button and a broken duplicate column.
- **Fogg: PASS.** Directions and calling each take one tap. A thumb-reach bar on phones appears after the first screen. The group form writes the WhatsApp message for the visitor.
