// MCCS Digital Pulse version history (v73). Newest first. pulse_release.py refuses to release a version without an entry here.
// Public file: plain words only. No data, names, IDs or links.
const PULSE_LOG=[{"v": "v87", "d": "2026-12-14", "t": "Campaigns: Print report, an A4 campaign report to print or save as PDF", "c": ["New Print report button at the top of every campaign page, and a Print button on the campaign banner in search", "The report mirrors the campaign page: dates, day X of N, phase, as-of time, totals, phases, one card per touchpoint with its charts and what it means, data-scope notes, early-stop warnings and sources", "A4 portrait, usually two pages. Clean style by default (paper-friendly); Navy and Dusk on the report bar, and the choice is remembered", "TV plays follow the campaign page's Marketing Office Screens switch, and the report says which way it is set. Each page shows when it was printed (JST) and the organization from Settings", "Phases cards on the campaign page now have a solid card background, so they stay easy to read over the sky"]},{"v": "v86", "d": "2026-12-14", "t": "Campaigns: a running campaign page for posts, web page and TV slides together", "c": ["New Campaigns view (dock on laptop and larger; Events page and Today on phones): day X of N, phases with a countdown to the next clue and the reveal, totals so far, and one card per touchpoint", "Campaigns come from a new Campaigns tab in the Strategic Events sheet: dates, phases, keywords, pinned post IDs, web paths and TV slide names. No code change is needed to add one", "Posts: pinned IDs always count; keyword matches only inside the campaign dates; collaborator accounts never. Each card compares views with that account's typical post over the last 90 days", "Website: GA4 page views and users by day for the campaign's web paths, with the days before the start for context", "TV: each listed slide shows its own status (running, scheduled for its date, or no plays yet). Plays leave out the Marketing Office Screens by default, with a switch to include them", "While a campaign runs it gets a pinned first tile in Today's Top content and an entry at the top of Today; matching posts and pages carry the campaign's name tag", "Search: a search that names a campaign offers its page, and the search report can use the campaign's dates, posts, web paths and slides", "Facebook Viewers are now kept from the export, so people reached adds FB viewers and IG reach (labeled as added together)", "Search reports warn about late signage plays only past 48 hours, since the plays sync can trail by up to two days"]}, {"v": "v85", "d": "2026-12-14", "t": "Search report: finds TV slides by the words on them, and says how far each source's data goes", "c": ["Signage search and search reports now read the text on each slide, not just its file name, so a slide named with a short code is found by the words people see on screen", "Slides that have left the screens keep their on-screen words on this device, so later reports still find them", "Search reports now say how far each source's data in Pulse runs (Facebook, Instagram, web pages, signage plays)", "When a source stops before the report's last day, the report says so in plain words, so a low web number is not mistaken for the real total", "The Web card says its numbers are Google Analytics 4 page data and that users are added up day by day"]},{"v": "v84", "d": "2026-11-24", "t": "Email: full year of newsletters and a 12-month summary", "c": ["Every 2026 newsletter now shows in All campaigns, back to January 15, with open rate, click rate, opens, clicks, bounces and unsubscribes", "The four newest newsletters have their full reports, with resends and link clicks updated", "The summary at the top can now cover the past 12 months, and says so with its dates. It compares with the 12 months before", "Best and lowest open rates are worked out from the newsletters in that window when the summary does not list them", "Subscribers now shows the change since the first newsletter of the year, January 15"]},{"v": "v83", "d": "2026-11-17", "t": "Social plan and planning runway", "c": ["New Social plan page: every post planned in the Wrike Social Calendar, checked against what went out on Facebook MCCS Okinawa and Instagram @mccsoki", "Each planned post shows if it went out, its views, Facebook only (Instagram not found), found on another MCCS page, or not found", "Coming up on social: the next 14 days with each item's Wrike status and days to go", "Planning runway: how many weeks ahead are planned (goal 3 weeks) and how much of the next 7 days is ready (goal: all Scheduled or Completed 7 days out)", "Lead time (added in Wrike to post date) starts measuring today and appears once enough new items arrive", "Today has a Social plan card with the runway and anything due in 3 days that is not ready"]},{"v": "v82", "d": "2026-11-16", "t": "Faster opening and a clearer loading sign", "c": ["Pulse opens much faster. Matching posts to programs and events now takes a fraction of the time", "Today shows its layout right away while the numbers fill in", "Event matches are saved on your device, so Today does not redo them each time you open the app", "Only data that changed is downloaded after an update, and all sources download at the same time", "The app opens from your device's copy and updates itself in the background", "New loading sign: a spinning ring with what Pulse is doing, then a green check when it is up to date. On phones it sits just above the menu bar"]},{"v": "v81", "d": "2026-11-16", "t": "Meeting brief for a department", "c": ["New Meeting brief: one page for a department meeting. Open it from the Programs page (it uses the branch you picked) or from any program", "Pick a whole branch, a group of programs or one program, then pick dates", "Shows social views, web users, emails and signage slides for those programs, a table of every program, talking points (what worked, gaps, what is coming up with its production status), top content and events", "Print A4 makes a clean two-page version to print or save as PDF", "Search report: web pages and newsletters now sit in two labelled tables, users for web pages and opens for newsletters, and pages with the same title show a short hint so you can tell them apart"]},{"v": "v80", "d": "2026-11-16", "t": "90 days date choice", "c": ["Every date picker now has a 90 days choice: the main range on Today, Social, Web, Events and Programs, and the dates in search and search reports", "90 days runs from yesterday back 90 days and compares with the 90 days before that"]},{"v": "v79", "d": "2026-11-16", "t": "Refresh now button", "c": ["A small refresh button sits next to the \"Updated\" line on Today, Social, Web and Programs", "Tap it to get the newest published data without opening Settings. It spins while it checks, then says if anything new came in", "It only gets data Hark has already published. Files dropped in Drive show up after the Monday publish run"]},{"v": "v78", "d": "2026-11-12", "t": "Web: Wi-Fi sign-in screen hidden", "c": ["The RecNet Wi-Fi accept screen no longer shows in the top pages, on Today, on TV or in reports, because it isn't a real page", "The Pages list says it was left out and how many views it had", "Visitor and visit totals don't change"]},{"v": "v77", "d": "2026-11-10", "t": "Big screens: pop-up panels fit and scroll", "c": ["On very wide screens, a slide's detail panel (and other pop-ups) ran off the top and bottom and couldn't scroll. They now fit inside the window and scroll"]},{"v": "v76", "d": "2026-11-10", "t": "Today: Email shows Subscribers", "c": ["The Email tile on Today now shows subscribers from the newest newsletter, with its date", "Opens and newsletters in your dates are still listed under it"]},{"v": "v75", "d": "2026-11-10", "t": "Email: Subscribers replaces Emails sent", "c": ["Subscribers shows how many people the newest newsletter went to, with the date and how many reached an inbox", "Shows the change since the first newsletter of the year", "The PDF report uses Subscribers too"]},{"v": "v74", "d": "2026-11-09", "t": "Web tab: new Devices and browsers card from the GA4 Tech overview export", "c": ["Shows phone vs computer vs tablet, top systems, browsers and screen sizes, with the export's own dates", "Calls out how many visits open inside the Facebook or Instagram app", "The weekly publish no longer stops if a Tech overview file is dropped in"]},
{
"v": "v73",
"d": "2026-11-09",
"t": "Version history in Settings; phone fixes: Web page list and Events filters no longer push the screen sideways; web visitors marked when estimated",
"c": [
"New: Settings › Version history lists every version and what changed",
"Fix: on phones, long event tags on the Web page list and the new priority filter on Events made the page scroll sideways",
"How Pulse works now says plainly that website visitors are estimated for days without a GA4 snapshot"
]
},
{
"v": "v72",
"d": "2026-11-09",
"t": "followers card no longer sticky under Every account; web visitors estimated from visits for days without a GA4 snapshot (labelled)"
},
{
"v": "v71",
"d": "2026-11-09",
"t": "CMO priority (P1-P3) on events list, cards, detail, Team brief; priority filter; month shown for undated events"
},
{
"v": "v70",
"d": "2026-11-09",
"t": "TV self-update (checks sw.js version every 10 min, reloads on change)"
},
{
"v": "v69",
"d": "2026-11-09",
"t": "TV social lists all follower pages (FB then IG, high to low), top 3 posts with smaller thumbs; Every account: Followers replaces Eng., Median views"
},
{
"v": "v68",
"d": "2026-11-08",
"t": "follower totals on Today, Social and TV social"
},
{
"v": "v67",
"d": "2026-11-08",
"t": "Open in Wrike links (new tab) on production calendar, event cards and team brief"
},
{
"v": "v66",
"d": "2026-11-08",
"t": "content gaps on Today, Team brief (daily standup / Tuesday), Slide history; past slides count in events, programs, search and reports by date"
},
{
"v": "v65",
"d": "2026-11-07",
"t": "Drive folder MCCS Digital Pulse names + links in How Pulse works"
},
{
"v": "v64",
"d": "2026-11-07",
"t": "Production calendar (Wrike export x Strategic Events) + Settings > How Pulse works"
},
{
"v": "v63",
"d": "2026-11-06",
"t": "stale signage warning"
},
{
"v": "v62",
"d": "2026-11-06",
"t": "rename to MCCS Digital Pulse (manifest id unchanged)"
},
{
"v": "v61",
"d": "2026-11-06",
"t": "Copy link for each TV view (Overview, Signage, Social, Website, Rotate all)"
},
{
"v": "v60",
"d": "2026-11-05",
"t": "email search names the careers/jobs link so career, jobs, hot jobs find newsletters; smart search sees it too"
},
{
"v": "v59",
"d": "2026-11-05",
"t": "plain-language Today scope lines; 'no % change' wording"
},
{
"v": "v58",
"d": "2026-11-05",
"t": "search report follows the current search date range on re-open"
},
{
"v": "v57",
"d": "2026-11-05",
"t": "TV link with passcode in URL fragment (Settings > TV, Copy TV link)"
},
{
"v": "v56",
"d": "2026-11-05",
"t": "on-device smart search (MiniLM, self-hosted), related words, email link URLs"
},
{
"v": "v54",
"d": "2026-11-05",
"t": "global search date range chips (follows app range; 7/30 days, YTD, all time, custom)"
},
{
"v": "v53",
"d": "2026-11-05",
"t": "search report from global search (options sheet, on-screen or Clean print)"
},
{
"v": "v52",
"d": "2026-11-05",
"t": "version tag next to MCCS Pulse; tapping MCCS Pulse returns to Today"
},
{
"v": "v50",
"d": "2026-11-03",
"t": "Connect buttons show Edit connections when an item is already connected"
},
{
"v": "v49",
"d": "2026-11-03",
"t": "instant feedback on connect/remove (drawer banner with Undo, chip pop, page updates in place, richer toasts)"
},
{
"v": "v48",
"d": "2026-11-03",
"t": "sponsors (paid ads) as a connection target; MCCS promotions vs paid ads on Signage"
},
{
"v": "v47",
"d": "2026-11-02",
"t": "match slides on their OCR text (items[].ocr)"
},
{
"v": "v46",
"d": "2026-11-02",
"t": "program family tree (Parent column), Connect on every slide, connected score + Not connected lists"
},
{
"v": "v44",
"d": "2026-11-02",
"t": "per-slide sheet (tap a slide: plays, vs prior, share, days on air, peak screens, daily trend, plays by location w/ partial label, linked events)"
},
{
"v": "v42",
"d": "2026-11-02",
"t": "label signage as today on Today blend"
},
{
"v": "v41",
"d": "2026-11-02",
"t": "freshness pill names sources that are behind (e.g. Instagram and Web: Oct 26); Today includes Email; GA4 100k-row tip"
},
{
"v": "v40",
"d": "2026-11-01",
"t": "center freshness notice under the vs-prior delta on phone/tablet"
},
{
"v": "v39",
"d": "2026-11-01",
"t": "'Metrics last updated' notice on Today and channel headers, amber when a weekly update is due"
},
{
"v": "v38",
"d": "2026-10-31",
"t": "Connections: shared review, connect drawer, rules"
},
{
"v": "v37",
"d": "2026-10-30",
"t": "Programs page (cross-channel per program, drill-down)"
},
{
"v": "v36",
"d": "2026-10-30",
"t": "Hub navigation, Today hub, Strategic Events and Program coverage"
},
{
"v": "v35",
"d": "2026-10-30",
"t": "unified search engine + global search"
},
{
"v": "v34",
"d": "2026-10-29",
"t": "refined Settings (grouped pages, sticky Done, all sources incl. signage + events slot)"
},
{
"v": "v33",
"d": "2026-10-29",
"t": "sheets fit the visible screen on iPhone (dvh) so Settings close stays reachable"
},
{
"v": "v32",
"d": "2026-10-29",
"t": "Signage top row balanced (KPIs | big number | rotation)"
},
{
"v": "v31",
"d": "2026-10-29",
"t": "Signage Now in rotation moves to top row"
},
{
"v": "v30",
"d": "2026-10-29",
"t": "Signage puts What's playing first, attention + rotation in right column"
},
{
"v": "v29",
"d": "2026-10-29",
"t": "viewport intelligence (wide/wall layouts), built-in collaborator exclude"
},
{
"v": "v28",
"d": "2026-10-29",
"t": "Signage tab (ScreenCloud) + TV views (?tv=all|signage|social|web|cycle)"
},
{
"v": "v27",
"d": "2026-10-26",
"t": "Settings Staff guide link to Pulse SOP"
},
{
"v": "v26",
"d": "2026-10-26",
"t": "lock/empty screen 'Marketing metrics, at a glance', greeting without name"
},
{
"v": "v24",
"d": "2026-10-26",
"t": "Email at a Glance band on PDF report page 1 (range campaigns or YTD), compact bands when web+email"
},
{
"v": "v23",
"d": "2026-10-26",
"t": "post list shows the sorted metric + High/Low sort direction toggle"
},
{
"v": "v21",
"d": "2026-10-26",
"t": "Email newsletter view (Constant Contact) + Clean report without red section lines"
},
{
"v": "v20",
"d": "2026-10-26",
"t": "service worker always revalidates app files"
},
{
"v": "v19",
"d": "2026-10-26",
"t": "Campaign report from search results"
}
];
SET_GROUPS.push({id:'versions',sec:0,title:'Version history',icon:SI('list'),val:()=>PULSE_V,
 page:()=>`<p class="scope sm mut">Every version of Pulse, newest first, and what changed. You're on <b>${esc(PULSE_V)}</b>. Any earlier version can be restored if something breaks; your data isn't affected.</p>
 <div class="slist noic vlog">${PULSE_LOG.map(e=>`<div class="srow vrow${e.v===PULSE_V?' on':''}"><span class="slb"><b>${esc(e.v)}</b>${e.v===PULSE_V?' <span class="vcur">this version</span>':''}<small>${esc(e.d?new Date(e.d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'')}</small><span class="vt">${esc(e.t)}</span>${(e.c||[]).length?`<ul>${e.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</span></div>`).join('')}</div>`,bind:()=>{}});
