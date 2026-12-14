# MCCS Digital Pulse version history

Newest first. Every version is a git tag; see Settings › Version history in the app.

## v87 (2026-12-14)
Campaigns: Print report, an A4 campaign report to print or save as PDF
- New Print report button at the top of every campaign page, and a Print button on the campaign banner in search
- The report mirrors the campaign page: dates, day X of N, phase, as-of time, totals, phases, one card per touchpoint with its charts and what it means, data-scope notes, early-stop warnings and sources
- A4 portrait, usually two pages. Clean style by default (paper-friendly); Navy and Dusk on the report bar, and the choice is remembered
- TV plays follow the campaign page's Marketing Office Screens switch, and the report says which way it is set. Each page shows when it was printed (JST) and the organization from Settings
- Phases cards on the campaign page now have a solid card background, so they stay easy to read over the sky

## v86 (2026-12-14)
Campaigns: a running campaign page for posts, web page and TV slides together
- New Campaigns view (dock on laptop and larger; Events page and Today on phones): day X of N, phases with a countdown to the next clue and the reveal, totals so far, and one card per touchpoint
- Campaigns come from a new Campaigns tab in the Strategic Events sheet: dates, phases, keywords, pinned post IDs, web paths and TV slide names. No code change is needed to add one
- Posts: pinned IDs always count; keyword matches only inside the campaign dates; collaborator accounts never. Each card compares views with that account's typical post over the last 90 days
- Website: GA4 page views and users by day for the campaign's web paths, with the days before the start for context
- TV: each listed slide shows its own status (running, scheduled for its date, or no plays yet). Plays leave out the Marketing Office Screens by default, with a switch to include them
- While a campaign runs it gets a pinned first tile in Today's Top content and an entry at the top of Today; matching posts and pages carry the campaign's name tag
- Search: a search that names a campaign offers its page, and the search report can use the campaign's dates, posts, web paths and slides
- Facebook Viewers are now kept from the export, so people reached adds FB viewers and IG reach (labeled as added together)
- Search reports warn about late signage plays only past 48 hours, since the plays sync can trail by up to two days

## v85 (2026-12-14)
Search report: finds TV slides by the words on them, and says how far each source's data goes
- Signage search and search reports now read the text on each slide, not just its file name, so a slide named with a short code is found by the words people see on screen
- Slides that have left the screens keep their on-screen words on this device, so later reports still find them
- Search reports now say how far each source's data in Pulse runs (Facebook, Instagram, web pages, signage plays)
- When a source stops before the report's last day, the report says so in plain words, so a low web number is not mistaken for the real total
- The Web card says its numbers are Google Analytics 4 page data and that users are added up day by day

## v84 (2026-11-24)
Email: full year of newsletters and a 12-month summary
- Every 2026 newsletter now shows in All campaigns, back to January 15, with open rate, click rate, opens, clicks, bounces and unsubscribes
- The four newest newsletters have their full reports, with resends and link clicks updated
- The summary at the top can now cover the past 12 months, and says so with its dates. It compares with the 12 months before
- Best and lowest open rates are worked out from the newsletters in that window when the summary does not list them
- Subscribers now shows the change since the first newsletter of the year, January 15

## v83 (2026-11-17)
Social plan and planning runway
- New Social plan page: every post planned in the Wrike Social Calendar, checked against what went out on Facebook MCCS Okinawa and Instagram @mccsoki
- Each planned post shows if it went out, its views, Facebook only (Instagram not found), found on another MCCS page, or not found
- Coming up on social: the next 14 days with each item's Wrike status and days to go
- Planning runway: how many weeks ahead are planned (goal 3 weeks) and how much of the next 7 days is ready (goal: all Scheduled or Completed 7 days out)
- Lead time (added in Wrike to post date) starts measuring today and appears once enough new items arrive
- Today has a Social plan card with the runway and anything due in 3 days that is not ready

## v82 (2026-11-16)
Faster opening and a clearer loading sign
- Pulse opens much faster. Matching posts to programs and events now takes a fraction of the time
- Today shows its layout right away while the numbers fill in
- Event matches are saved on your device, so Today does not redo them each time you open the app
- Only data that changed is downloaded after an update, and all sources download at the same time
- The app opens from your device's copy and updates itself in the background
- New loading sign: a spinning ring with what Pulse is doing, then a green check when it is up to date. On phones it sits just above the menu bar

## v81 (2026-11-16)
Meeting brief for a department
- New Meeting brief: one page for a department meeting. Open it from the Programs page (it uses the branch you picked) or from any program
- Pick a whole branch, a group of programs or one program, then pick dates
- Shows social views, web users, emails and signage slides for those programs, a table of every program, talking points (what worked, gaps, what is coming up with its production status), top content and events
- Print A4 makes a clean two-page version to print or save as PDF
- Search report: web pages and newsletters now sit in two labelled tables, users for web pages and opens for newsletters, and pages with the same title show a short hint so you can tell them apart

## v80 (2026-11-16)
90 days date choice
- Every date picker now has a 90 days choice: the main range on Today, Social, Web, Events and Programs, and the dates in search and search reports
- 90 days runs from yesterday back 90 days and compares with the 90 days before that

## v79 (2026-11-16)
Refresh now button
- A small refresh button sits next to the "Updated" line on Today, Social, Web and Programs
- Tap it to get the newest published data without opening Settings. It spins while it checks, then says if anything new came in
- It only gets data Hark has already published. Files dropped in Drive show up after the Monday publish run

## v78 (2026-11-12)
Web: Wi-Fi sign-in screen hidden
- The RecNet Wi-Fi accept screen no longer shows in the top pages, on Today, on TV or in reports, because it isn't a real page
- The Pages list says it was left out and how many views it had
- Visitor and visit totals don't change

## v77 (2026-11-10)
Big screens: pop-up panels fit and scroll
- On very wide screens, a slide's detail panel (and other pop-ups) ran off the top and bottom and couldn't scroll. They now fit inside the window and scroll

## v76 (2026-11-10)
Today: Email shows Subscribers
- The Email tile on Today now shows subscribers from the newest newsletter, with its date
- Opens and newsletters in your dates are still listed under it

## v75 (2026-11-10)
Email: Subscribers replaces Emails sent
- Subscribers shows how many people the newest newsletter went to, with the date and how many reached an inbox
- Shows the change since the first newsletter of the year
- The PDF report uses Subscribers too

## v74 (2026-11-09)
Web tab: new Devices and browsers card from the GA4 Tech overview export
- Shows phone vs computer vs tablet, top systems, browsers and screen sizes, with the export's own dates
- Calls out how many visits open inside the Facebook or Instagram app
- The weekly publish no longer stops if a Tech overview file is dropped in

## v73 (2026-11-09)
Version history in Settings; phone fixes: Web page list and Events filters no longer push the screen sideways; web visitors marked when estimated
- New: Settings › Version history lists every version and what changed
- Fix: on phones, long event tags on the Web page list and the new priority filter on Events made the page scroll sideways
- How Pulse works now says plainly that website visitors are estimated for days without a GA4 snapshot

## v72 (2026-11-09)
followers card no longer sticky under Every account; web visitors estimated from visits for days without a GA4 snapshot (labelled)

## v71 (2026-11-09)
CMO priority (P1-P3) on events list, cards, detail, Team brief; priority filter; month shown for undated events

## v70 (2026-11-09)
TV self-update (checks sw.js version every 10 min, reloads on change)

## v69 (2026-11-09)
TV social lists all follower pages (FB then IG, high to low), top 3 posts with smaller thumbs; Every account: Followers replaces Eng., Median views

## v68 (2026-11-08)
follower totals on Today, Social and TV social

## v67 (2026-11-08)
Open in Wrike links (new tab) on production calendar, event cards and team brief

## v66 (2026-11-08)
content gaps on Today, Team brief (daily standup / Tuesday), Slide history; past slides count in events, programs, search and reports by date

## v65 (2026-11-07)
Drive folder MCCS Digital Pulse names + links in How Pulse works

## v64 (2026-11-07)
Production calendar (Wrike export x Strategic Events) + Settings > How Pulse works

## v63 (2026-11-06)
stale signage warning

## v62 (2026-11-06)
rename to MCCS Digital Pulse (manifest id unchanged)

## v61 (2026-11-06)
Copy link for each TV view (Overview, Signage, Social, Website, Rotate all)

## v60 (2026-11-05)
email search names the careers/jobs link so career, jobs, hot jobs find newsletters; smart search sees it too

## v59 (2026-11-05)
plain-language Today scope lines; 'no % change' wording

## v58 (2026-11-05)
search report follows the current search date range on re-open

## v57 (2026-11-05)
TV link with passcode in URL fragment (Settings > TV, Copy TV link)

## v56 (2026-11-05)
on-device smart search (MiniLM, self-hosted), related words, email link URLs

## v54 (2026-11-05)
global search date range chips (follows app range; 7/30 days, YTD, all time, custom)

## v53 (2026-11-05)
search report from global search (options sheet, on-screen or Clean print)

## v52 (2026-11-05)
version tag next to MCCS Pulse; tapping MCCS Pulse returns to Today

## v50 (2026-11-03)
Connect buttons show Edit connections when an item is already connected

## v49 (2026-11-03)
instant feedback on connect/remove (drawer banner with Undo, chip pop, page updates in place, richer toasts)

## v48 (2026-11-03)
sponsors (paid ads) as a connection target; MCCS promotions vs paid ads on Signage

## v47 (2026-11-02)
match slides on their OCR text (items[].ocr)

## v46 (2026-11-02)
program family tree (Parent column), Connect on every slide, connected score + Not connected lists

## v44 (2026-11-02)
per-slide sheet (tap a slide: plays, vs prior, share, days on air, peak screens, daily trend, plays by location w/ partial label, linked events)

## v42 (2026-11-02)
label signage as today on Today blend

## v41 (2026-11-02)
freshness pill names sources that are behind (e.g. Instagram and Web: Oct 26); Today includes Email; GA4 100k-row tip

## v40 (2026-11-01)
center freshness notice under the vs-prior delta on phone/tablet

## v39 (2026-11-01)
'Metrics last updated' notice on Today and channel headers, amber when a weekly update is due

## v38 (2026-10-31)
Connections: shared review, connect drawer, rules

## v37 (2026-10-30)
Programs page (cross-channel per program, drill-down)

## v36 (2026-10-30)
Hub navigation, Today hub, Strategic Events and Program coverage

## v35 (2026-10-30)
unified search engine + global search

## v34 (2026-10-29)
refined Settings (grouped pages, sticky Done, all sources incl. signage + events slot)

## v33 (2026-10-29)
sheets fit the visible screen on iPhone (dvh) so Settings close stays reachable

## v32 (2026-10-29)
Signage top row balanced (KPIs | big number | rotation)

## v31 (2026-10-29)
Signage Now in rotation moves to top row

## v30 (2026-10-29)
Signage puts What's playing first, attention + rotation in right column

## v29 (2026-10-29)
viewport intelligence (wide/wall layouts), built-in collaborator exclude

## v28 (2026-10-29)
Signage tab (ScreenCloud) + TV views (?tv=all|signage|social|web|cycle)

## v27 (2026-10-26)
Settings Staff guide link to Pulse SOP

## v26 (2026-10-26)
lock/empty screen 'Marketing metrics, at a glance', greeting without name

## v24 (2026-10-26)
Email at a Glance band on PDF report page 1 (range campaigns or YTD), compact bands when web+email

## v23 (2026-10-26)
post list shows the sorted metric + High/Low sort direction toggle

## v21 (2026-10-26)
Email newsletter view (Constant Contact) + Clean report without red section lines

## v20 (2026-10-26)
service worker always revalidates app files

## v19 (2026-10-26)
Campaign report from search results

