# All FicWrapped page copy lives here. FAQ text is used for both the visible FAQ and FAQPage JSON-LD.
# Facts about AO3 checked against the otwarchive source (readings controller, Pagy limit = ITEMS_PER_PAGE 25,
# "Turn on History" preference text) on 25 November 2026.
PUBLISHED = "2026-11-25"
LAST_UPDATED = "2026-12-12"   # home page; each guide has its own "updated"
CHECKED = "25 November 2026"
EMAIL = "hello@yansquared.com"
GITHUB = "https://github.com/helloyansquared/ficwrapped"

HOME_TITLE = "AO3 Wrapped 2026: Free, No Password Needed | FicWrapped"
HOME_DESC = "Free fan-made AO3 Wrapped 2026. A bookmark reads your AO3 History in your own browser and makes shareable cards: top fandoms, ships, tags, reader type. No password."

DEFINITION = ("AO3 Wrapped is a fan-made, Spotify-Wrapped-style year in review of your reading on Archive of Our Own (AO3). "
              "AO3 has no official one. FicWrapped builds it from your AO3 History, inside your own browser.")

FACTS_ROWS = [
    ("Official AO3 Wrapped", f"None. As of {CHECKED}, AO3 has no official Wrapped or personal year-in-review feature."),
    ("Where the data comes from", "Your AO3 History, at <code>archiveofourown.org/users/your-name/readings</code>. It shows 25 works per page, most recently visited first, and only you can open it, while logged in."),
    ("Which fics count for 2026", "A fic counts for 2026 if you last opened it in 2026. AO3 stores only the most recent visit date for each work, so a fic read in March and reopened in October counts in October."),
    ("Fics", "Each work counts once, however many times you opened it. Works you opened but didn't finish still count: AO3 records visits, not finished reads."),
    ("Words", "The work's full word count as shown on AO3, not the chapters you actually read."),
    ("Visits", "AO3's own \"Visited N times\" counter for each work, which is how the most-reread card is chosen."),
    ("Deleted works", "Counted separately. AO3 keeps only the date for them, so they aren't in the fandom or tag totals."),
    ("AO3 outage, 2026", "AO3 was offline from 29 October to 15 November 2026, so no one's History has visits from those days."),
    ("Reading time", "Total words ÷ 250 words a minute."),
    ("Bookmarks Edition", "Optional: Use my Bookmarks reads <code>archiveofourown.org/users/your-name/bookmarks</code> instead. A fic counts for the year you bookmarked it, works only (not series or external works), and the visits slot shows how many different authors you saved."),
    ("Speed", "The bookmark reads about one History page (25 fics) a second. If AO3 asks it to slow down, it waits and carries on."),
    ("What you need", "An AO3 account, logged in, with History switched on (AO3 Preferences → Turn on History)."),
    ("FicWrapped", "A free, open-source fan tool first published on 25 November 2026. It never asks for your AO3 password and uploads nothing."),
]

def facts_table():
    rows = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td></tr>" for a, b in FACTS_ROWS)
    return f'<table class="facts"><caption class="sr">How FicWrapped counts your AO3 History (checked {CHECKED})</caption>{rows}</table>'

# Ways people make an AO3 Wrapped. Described by method, not by naming tools. (checked 25 November 2026)
METHODS = [
    ("Website that logs in for you", "Yes, your AO3 password", "Their server", "Yes", "Everything your account can see, until you change your password"),
    ("Colab notebook or script", "Your AO3 username and password, or cookie values copied from a logged-in AO3 page", "Google's servers", "Awkward", "Depends on the code; the notebook runs with your login"),
    ("Browser extension", "No", "Your browser", "Only where the browser supports extensions (e.g. Firefox for Android)", "Whatever its permissions allow"),
    ("Bookmarklet (FicWrapped)", "No", "Your own AO3 tab", "Yes, Safari and Chrome", "Nothing: the list goes from your AO3 tab to the FicWrapped tab"),
    ("Paste History pages (FicWrapped)", "No", "The FicWrapped page", "Yes", "Only what you paste"),
]

TOOLS_CHECKED = "26 November 2026"
# Named AO3 Wrapped tools, from each tool's own page, repository or store listing (checked by hand and by the advisor).
# (name, url, how it reads History, where it runs, phone, price, source)
TOOLS = [
    ("BotHermione Wrapped", "https://www.bothermione.com/wrapped", "Asks for your AO3 password and logs in for you; says it stores none of your details", "Their server (the page says a Flask container on Heroku)", "Not stated", "Not stated", "Its own page; the text refers to 2023"),
    ("ao3wrapped (teresachenec)", "https://github.com/teresachenec/ao3wrapped", "You type your AO3 username and password into the Python script", "Your own computer (Python)", "Not stated", "Free (public code)", "GitHub README"),
    ("ao3-wrapped (twitchy-ears)", "https://github.com/twitchy-ears/ao3-wrapped", "Asks for your AO3 username and password, then scans History", "Your own computer (Python script, Windows or Linux app)", "Not stated", "Free (public code, GPL-3.0)", "GitHub README"),
    ("Colab notebook (nyxbda)", "https://any-other-fandom-blog.tumblr.com/post/738316878158692352/for-those-who-are-not-as-familiar-with-python-and", "AO3 username and password by default; the author also describes an extension route", "Google Colab, or your own computer", "Not stated", "Not stated", "Author's Tumblr post"),
    ("AO3 Wrapped 2025 Colab (lynx-laurel)", "https://www.reddit.com/r/AO3/comments/1pd48sl/ao3_wrapped_2025/", "You paste cookie values copied from your logged-in AO3 page, so it reads History as you", "Google Colab", "No: the notebook says you need a computer", "Not stated", "Author's Reddit post (December 2025) and the notebook, which on 29 November 2026 said at the top that the script no longer works because it seems Cloudflare has blocked Colab's IP address"),
    ("AO3-Wrapped notebook (anulomufa)", "https://github.com/anulomufa/AO3-Wrapped", "You run a Login cell to sign in to AO3; the method isn't described", "Google Colab or Jupyter", "Not stated", "Free (public code)", "GitHub README"),
    ("AO3 Wrapped (ao3wrapped.vercel.app)", "https://ao3wrapped.vercel.app/", "Chrome extension; the site and its Chrome Web Store listing say no AO3 username or password is needed", "Your browser, according to the site", "No: the site says desktop Chrome only", "Not stated", "Its own home page and its Chrome Web Store listing (version 0.1.1, updated 13 April 2026), checked 29 November 2026"),
    ("AO3-wrapped Firefox add-on (Ariadne)", "https://addons.mozilla.org/en-US/firefox/addon/ao3-wrapped/", "Firefox extension with access to archiveofourown.org; marked beta", "Your browser", "Listed for Firefox for Android", "Not stated", "Mozilla add-ons listing"),
    ("AO3+ Firefox add-on (Gita)", "https://addons.mozilla.org/en-US/firefox/addon/ao3-plus/", "Firefox extension; includes a yearly stats page called AO3 Wrapped", "Your browser", "Listed for Firefox for Android", "Not stated", "Mozilla add-ons listing"),
    ("AO3 Wrapped (LifeSim)", "https://lifesim.com/ao3-wrapped", "You paste your AO3 History pages, or open saved History pages (.html); the page says it never asks for your AO3 password", "Your device; the page says nothing is sent to a server", "Yes: the page gives phone copy-and-paste steps", "Free, according to the page", "Its own page, checked 29 November 2026 (the site sent us to its French version)"),
    ("ao3-wrapped-spreadsheet (SpaceOddish)", "https://github.com/SpaceOddish/ao3-wrapped-spreadsheet", "Doesn't use History: it counts your AO3 Bookmarks, which a separate bookmarklet downloads as a CSV that you paste into the sheet", "Google Sheets", "Not stated", "Free (public spreadsheet, MIT licence)", "GitHub README, checked 29 November 2026"),
    ("FicWrapped (this site)", "https://ficwrapped.yansquared.com/", "Bookmark on your logged-in AO3 tab, or paste History pages; never asks for a password", "Your own browser", "Yes: Safari or Chrome bookmark, or paste", "Free; optional $3.99 Supporter Pack", "This site"),
]

def tools_table():
    head = "<tr><th scope=\"col\">Tool</th><th scope=\"col\">How it gets your History</th><th scope=\"col\">Where it runs</th><th scope=\"col\">Phone</th><th scope=\"col\">Price</th><th scope=\"col\">Source</th></tr>"
    rows = "".join(f"<tr><th scope=\"row\"><a href=\"{u}\" rel=\"nofollow noopener\">{n}</a></th><td>{h}</td><td>{w}</td><td>{ph}</td><td>{pr}</td><td>{s}</td></tr>" for n, u, h, w, ph, pr, s in TOOLS)
    return f'<div class="tablewrap"><table class="facts methods"><caption>AO3 Wrapped tools and what their own pages say (checked {TOOLS_CHECKED})</caption>{head}{rows}</table></div>'

def methods_table():
    head = "<tr><th scope=\"col\">Method</th><th scope=\"col\">Needs your AO3 password or cookie?</th><th scope=\"col\">Where it runs</th><th scope=\"col\">Works on a phone</th><th scope=\"col\">What the tool's owner can see</th></tr>"
    rows = "".join(f"<tr><th scope=\"row\">{m}</th><td>{p}</td><td>{w}</td><td>{ph}</td><td>{s}</td></tr>" for m, p, w, ph, s in METHODS)
    return f'<div class="tablewrap"><table class="facts methods"><caption>Ways to make an AO3 Wrapped, compared (checked {CHECKED})</caption>{head}{rows}</table></div>'

QA = {
    "official": ("Is there an official AO3 Wrapped?",
        "No. AO3 doesn't make a personal year-in-review. Every AO3 Wrapped is fan-made from your AO3 History. FicWrapped is one of them: it reads your History in your own browser and turns it into shareable cards, without asking for your password."),
    "how": ("How do I do AO3 Wrapped?",
        "Drag the AO3 Wrapped bookmark from ficwrapped.yansquared.com to your bookmarks bar, open AO3 while logged in and click it. It reads your History pages for the year, then you click Open my Wrapped to see and save your cards. It takes about a minute for most readers."),
    "stats": ("How do I see my AO3 reading stats?",
        "AO3 doesn't show reading statistics. Its Statistics page (My Dashboard → Statistics) only covers your own works and account: hits, kudos, comment threads, bookmarks, subscriptions and word count. AO3 says that for privacy reasons, further statistics about a user's activity aren't available. If History is turned on, AO3 does track when and how often you visited each work. FicWrapped reads that History in your own browser and turns it into reading stats for the year: fics and words opened, top fandoms, ships, characters and tags. For your own works, FicWrapped's Writer's Edition turns the Statistics page into cards."),
    "writers": ("Is there an AO3 Wrapped for writers?",
        "Not an official one. FicWrapped has a Writer's Edition: click the FicWrapped bookmark on AO3, pick the year and click Writer's Edition. It reads your own AO3 Statistics page and works list in your browser and makes cards with the words you posted that year, hits, kudos, comment threads, your most-read work, fandoms, ships and a writer type. It's free and never asks for your password."),
    "writerstats": ("What does the Writer's Edition count?",
        "It uses AO3's own Statistics page for the year you pick. Works count if you posted at least one chapter that year. Words are only the words in chapters posted that year. Hits, kudos, comment threads, bookmarks and subscriptions are all-time totals for those works, because AO3 doesn't split them by year."),
    "bookmarks": ("Can I make my AO3 Wrapped from my Bookmarks instead of my History?",
        "Yes. History counts every fic you opened, finished or not. If you bookmark what you actually read, click the FicWrapped bookmark on AO3, pick the year and click Use my Bookmarks. It reads your own Bookmarks pages, private bookmarks included, and makes the same cards from the fics you bookmarked that year, in the month you bookmarked them. Bookmarked series and external works aren't counted, and the most-visited card is left out, because every bookmark counts once."),
    "anon": ("Will the Writer's Edition show my anonymous or unrevealed works?",
        "AO3's Statistics page includes them. When FicWrapped manages to read your whole works list, it leaves off the cards any work that isn't on it, because AO3 keeps anonymous and unrevealed works off your works list. If it couldn't read the whole list, it tells you and leaves everything ticked. Either way you can tick or untick every work before you save or share, so check the list if you have exchange fics."),
    "password": ("Does FicWrapped need my AO3 password?",
        "No. You log in to AO3 yourself, on AO3, as usual. The bookmark runs in that AO3 tab, reads only your own History pages (or your own Bookmarks pages if you choose them, or, for the Writer's Edition, your own Statistics page and works list) and passes the list to the FicWrapped tab you open. It never sees your password or cookies, and nothing is uploaded to a server."),
    "tools": ("What AO3 Wrapped tools are there?",
        "None are official; all are fan-made. On 26 November 2026 we found a website that logs in for you (BotHermione Wrapped), Python scripts you run yourself (teresachenec's ao3wrapped and twitchy-ears' ao3-wrapped), Colab notebooks (lynx-laurel's AO3 Wrapped 2025, nyxbda's and anulomufa's), browser extensions (ao3wrapped.vercel.app for Chrome, and the AO3-wrapped and AO3+ add-ons for Firefox) and FicWrapped, which uses a bookmark or pasted History pages. On 29 November 2026 we added LifeSim's AO3 Wrapped, which reads History pages you paste, and SpaceOddish's spreadsheet, which counts your Bookmarks instead of your History; lynx-laurel's notebook now says it no longer works. The table on our AO3 Wrapped without a password page lists what each one says about passwords, where it runs and phones."),
    "whichpass": ("Which AO3 Wrapped tools ask for my AO3 password?",
        "Going by their own pages on 26 November 2026: BotHermione Wrapped, teresachenec's ao3wrapped, twitchy-ears' ao3-wrapped and the default mode of nyxbda's Colab notebook ask for your AO3 username and password, and lynx-laurel's AO3 Wrapped 2025 notebook asks for cookie values from your logged-in AO3 page, which lets it read your account as you (on 29 November 2026 the notebook said it no longer works). The ao3wrapped.vercel.app Chrome extension says it needs neither, LifeSim's AO3 Wrapped (checked 29 November 2026) says it never asks for your password, and FicWrapped never asks for a password. The two Firefox add-on listings don't say either way, and anulomufa's notebook has a login step whose method isn't described. We haven't tested or audited these tools."),
    "nopass": ("Is there an AO3 Wrapped that doesn't need my password?",
        "Yes. Tools that run in your own logged-in browser, like bookmarklets and some extensions, or that read History pages you paste, never receive your AO3 password. FicWrapped works both ways. Websites, scripts and most Colab notebooks that log in for you do need it."),
    "phone": ("Can I make my AO3 Wrapped on my phone?",
        "Yes. On iPhone Safari and Android Chrome you can save the bookmark code as a bookmark and tap it on AO3; the steps are on the home page. If that's fiddly, copy your History pages one at a time and paste them into FicWrapped instead."),
    "unfinished": ("Why does my Wrapped count fics I didn't finish?",
        "AO3 History records every work you open, not every work you finish, and it shows each work's full word count. So the totals are fics and words you opened. Most AO3 Wrapped tools count the same way."),
    "months": ("Why do some months look empty?",
        "AO3 keeps only the last time you visited each work. If you read a fic in February and reopened it in November, it shows up in November. Fics you removed from your History, or read while logged out or with History off, aren't counted. AO3 was also offline from 29 October to 15 November 2026, so no one's History has visits from those days."),
    "empty": ("Why is my AO3 History empty?",
        "AO3 only saves History while it's switched on. Check Preferences on AO3 and turn on History. If you cleared your History, those visits are gone and no tool can get them back."),
    "low": ("Why are my numbers lower than I expected?",
        "Usually because AO3 keeps only the last date you opened each work: a fic you read in 2025 and reopened in 2026 counts once, in 2026, and rereads count as one fic. Fics read while logged out, with History switched off, or removed from History aren't counted. And AO3 was offline from 29 October to 15 November 2026, so those weeks are empty for everyone."),
    "slow": ("How long does it take?",
        "About one second per History page of 25 fics, so 400 fics take around 20 seconds. If AO3 asks it to slow down, FicWrapped waits and continues on its own. You can also stop early and use what's loaded."),
    "free": ("Is FicWrapped free?",
        "Yes, the whole Wrapped is free, every card in the original colours. An optional $3.99 Supporter Pack adds thirty card styles, more card colours and patterns, a printable poster and cards without the web address. Saving your History as a CSV or an offline page is free."),
    "forwho": ("Who is FicWrapped for, and when should I use something else?",
        "FicWrapped is for AO3 readers who want a year in review of their own reading without giving a website their password. It works in any browser that can run a bookmark, including phones, or by pasting your History. Use something else if you want statistics for all of AO3 (AO3's yearly statistics posts cover the whole archive) . For works you posted, use the Writer's Edition, which turns your AO3 Statistics page into cards. If your AO3 History was switched off, FicWrapped can only count what History recorded."),
    "safe": ("Is it safe to run a bookmark on AO3?",
        "A bookmark runs code in the AO3 tab, so only use ones you can read. FicWrapped's script is short, published at ficwrapped.yansquared.com/c.js and on GitHub, and it only fetches your own History and Marked for Later pages, or your own Bookmarks pages if you pick them, or, if you pick the Writer's Edition, your own Statistics page and works list, about one page a second. It never opens a work, so it can't add works to your History or add hits. FicWrapped is an unofficial fan tool. If you'd rather not run any code on AO3, use the paste option."),
    "blocked": ("Will AO3 block me for using it?",
        "FicWrapped reads your History at about the pace of someone clicking Next, and it backs off when AO3 says to retry later. That's far gentler than downloading fics. If AO3 is down or under maintenance, wait and try again later."),
    "lastyear": ("Can I make an AO3 Wrapped for last year?",
        "Partly. Choose 2025 in the Year menu. Because AO3 keeps only the last date you visited each work, fics you reopened in 2026 have moved to 2026, so a 2025 Wrapped made now is incomplete."),
    "topships": ("Does FicWrapped show the AO3 top ships of 2026?",
        "No. The AO3 top ships lists you see each year are site-wide rankings compiled by fans from AO3's public statistics. FicWrapped shows your own top ships: the relationships tagged on the fics you opened."),
    "fictoepub": ("Can I also download the fics in my Wrapped?",
        "FicWrapped links each fic in the History export to its AO3 page. To turn AO3's HTML downloads into an EPUB for Kindle, Kobo or Apple Books, use FicToEpub, a free converter by the same maker."),
    "whosees": ("Can other people see my AO3 History?",
        "No. AO3 only lets the account owner open their History, and only while logged in. It lists each work you opened, the last date you visited it and how many times. You can delete single entries, clear it, or switch it off in Preferences."),
    "where": ("Where is my AO3 History?",
        "Log in, click your name in the top menu and choose History, or go to archiveofourown.org/users/your-name/readings. Marked for Later is a tab on the same page."),
    "keepoff": ("If I switch History off, is my old History deleted?",
        "No. AO3 says works you visited while History was on are still saved after you switch it off; you just have to switch it back on to see them. To remove them, use Clear History, which can't be undone."),
}
HOME_FAQ = ["official", "how", "writers", "bookmarks", "stats", "password", "phone", "unfinished", "months", "low", "empty", "slow", "lastyear", "free", "forwho", "safe", "blocked", "topships", "fictoepub"]

PAGES = [
    {
        "slug": "ao3-wrapped-for-writers",
        "updated": "2026-11-29",
        "crumb": "AO3 Wrapped for writers",
        "title": "AO3 Wrapped for Writers 2026: Your Works' Stats as Cards | FicWrapped",
        "h1": "How do I make an AO3 Wrapped for the fics I wrote?",
        "description": "AO3 Wrapped Writer's Edition: turn your AO3 Statistics page into shareable cards. Words you wrote this year, hits, kudos, top work, fandoms and ships. Free, no password.",
        "answer": "Use FicWrapped's Writer's Edition. Open AO3 while logged in, click the FicWrapped bookmark, pick the year and click Writer's Edition. It reads your own AO3 Statistics page and works list in that tab, then opens cards with the words you posted that year, your hits, kudos and comment threads, your most-read work, your fandoms and ships, and a writer type. It never asks for your password.",
        "cta": "Get the bookmark",
        "body": """<h2>Make your Writer's Edition, step by step</h2>
<ol>
<li><b>Add the bookmark.</b> On <a href="/">the FicWrapped home page</a>, drag the purple <b>✦ AO3 Wrapped</b> button to your bookmarks bar. It's the same bookmark as the reader Wrapped. On a phone, follow <a href="/ao3-wrapped-on-phone/">these steps</a>.</li>
<li><b>Open AO3 and log in.</b> Your Statistics page is only visible to you while you're logged in.</li>
<li><b>Click the bookmark, pick the year, and click Writer's Edition.</b> FicWrapped reads your Statistics page for that year, then your works list, about one page a second, to pick up your tags and ratings.</li>
<li><b>Click Open my Wrapped.</b> Your cards open in a new tab. Untick any work you don't want on them, then save or share.</li>
</ol>
<h2>What the numbers mean</h2>
<p>The numbers come from AO3's own Statistics page (<code>archiveofourown.org/users/your-name/stats</code>), so they match what you see there. We checked how AO3 builds that page in the <a href="https://github.com/otwcode/otwarchive/blob/master/app/controllers/stats_controller.rb">Archive's open-source code</a> on 29 November 2026.</p>
<ul>
<li><b>Which works count:</b> every work with at least one chapter posted in the year you pick. A work you started in 2024 and updated in 2026 counts for 2026.</li>
<li><b>Words:</b> only the words in chapters you posted that year, not the whole work.</li>
<li><b>Hits, kudos, comment threads, bookmarks and subscriptions:</b> all-time totals for those works. AO3 doesn't split them by year, so the cards label them all-time. A fic you started years ago and updated this year brings all its hits with it.</li>
<li><b>Kudos per 100 hits:</b> kudos divided by hits, times 100. Works with fewer than 100 hits are left out of the "loved most" card.</li>
<li><b>Fandoms, ships, characters, tags and ratings:</b> read from your works list. If AO3 slows FicWrapped down there, you still get the number cards.</li>
<li><b>People subscribed to you:</b> your current total, not just this year.</li>
</ul>
<h2>Anonymous works, exchange gifts and unrevealed fics</h2>
<p>Your Statistics page includes works you posted anonymously or into a collection that hasn't been revealed yet, but AO3 keeps them off your works list. When FicWrapped reads your whole works list and can't find a work there, it leaves it off the cards and marks it on the list, so a Yuletide or exchange fic isn't given away by accident. If it couldn't read the whole list (for example AO3 slowed it down), it says so and leaves every work ticked. Check the list before you share, and untick anything else you'd rather keep quiet.</p>
<h2>Does it see my password or drafts?</h2>
<p>No. It runs in your own AO3 tab and fetches only your Statistics page and your works list, then hands the numbers to the FicWrapped tab with the browser's postMessage. It doesn't open your works, so it can't add hits, and it doesn't read drafts, messages, comments or your password. Nothing is uploaded. The code is public: <a href="/c.js">c.js</a>, <a href="/core.js">core.js</a> and <a href="https://github.com/helloyansquared/ficwrapped">GitHub</a>.</p>
<h2>Made the writer template by hand before?</h2>
<p>Every December writers on Tumblr fill in "AO3 Wrapped writer's edition" templates by copying numbers from the Statistics page. The Writer's Edition reads the same page, so you can use its cards on their own or copy the numbers into a template. To check any number, open your Statistics page on AO3 and pick the same year.</p>""",
        "faq": ["writers", "writerstats", "anon", "password", "safe"],
        "links": ["how-to-do-ao3-wrapped", "is-ao3-wrapped-safe", "ao3-wrapped-on-phone"],
    },
    {
        "slug": "how-to-do-ao3-wrapped",
        "updated": "2026-12-12",
        "crumb": "How to do AO3 Wrapped",
        "title": "How to Do AO3 Wrapped 2026: 1-Minute Tutorial | FicWrapped",
        "h1": "How do I do AO3 Wrapped?",
        "description": "AO3 Wrapped tutorial for 2026: add a bookmark, click it on AO3, save your cards. About a minute, free, and nobody gets your AO3 password.",
        "answer": "AO3 doesn't make a Wrapped, so you build one from your AO3 History. With FicWrapped: drag the AO3 Wrapped bookmark to your bookmarks bar, open AO3 while logged in, click the bookmark, wait while it reads your History, then click Open my Wrapped. Your cards open in a new tab, ready to save or share.",
        "image": ("ficwrapped-example-2-fandoms", "Example AO3 Wrapped card showing a reader's top four fandoms"),
        "body": """<h2>Before you start</h2>
<ul><li>Be logged in to AO3 in this browser.</li><li>Make sure History is switched on (AO3 Preferences → Turn on History). AO3 can't show visits it never saved.</li><li>Use a computer if you can. On a phone, see <a href="/ao3-wrapped-on-phone/">AO3 Wrapped on your phone</a>.</li></ul>
<h2>AO3 Wrapped tutorial, step by step</h2>
<ol>
<li><b>Add the bookmark.</b> On <a href="/">the FicWrapped home page</a>, drag the purple <b>✦ AO3 Wrapped</b> button to your bookmarks bar. If you can't see the bar, press Ctrl+Shift+B (Cmd+Shift+B on a Mac).</li>
<li><b>Open AO3.</b> Go to archiveofourown.org and log in as usual. Any AO3 page works.</li>
<li><b>Click the bookmark.</b> A small FicWrapped box appears in the corner of AO3. Pick the year (2026 is the default), and tick <i>Also save my Marked for Later list</i> if you want it in your export.</li>
<li><b>Click Read my History.</b> The box reads your History pages one at a time, 25 fics per page and about one page a second, and stops when it reaches fics you last opened before the year started.</li>
<li><b>Click Open my Wrapped.</b> A new tab opens with your cards. Tap the right side of a card to go forward. Use <i>Share this card</i> on a phone, or <i>Save image</i> and <i>Save all cards</i> on a computer.</li>
</ol>
<h2>What's in your Wrapped</h2>
<p>Up to twelve cards: how many fics and words you opened, your top fandoms, ships, characters and additional tags, how your ratings split, the fic you visited most, your longest fic and how many were works in progress, your reading by month, your reader type, and a summary card laid out like an AO3 work header.</p>
<h2>If something goes wrong</h2>
<ul>
<li><b>“Log in to AO3 first”:</b> you're logged out in this tab. Log in and click the bookmark again.</li>
<li><b>“AO3 asked for a short break”:</b> AO3 is rate-limiting. Leave the tab open; FicWrapped waits and continues.</li>
<li><b>The new tab says the AO3 tab didn't answer:</b> go back to AO3, click <i>Save data file</i>, and drop that file on the FicWrapped page.</li>
<li><b>Nothing happens when you click the bookmark:</b> some browser extensions block bookmarklets. Try another browser, or <a href="/#load">paste your History</a> instead.</li>
<li><b>It stopped early, or you want to redo it:</b> click <i>Start over</i> in the box on AO3 (or click the bookmark again), then <i>Read my History</i>. To remove the saved Wrapped from FicWrapped, click <i>Clear &amp; start over</i> under its title. A one-year Wrapped stops by itself when it reaches the start of that year, so reading fewer pages than your History has is normal.</li>
</ul>
{FACTS}""",
        "faq": ["how", "slow", "empty", "months", "low"],
        "links": ["ao3-wrapped-on-phone", "ao3-wrapped-without-password", "ao3-wrapped-2025"],
    },
    {
        "slug": "ao3-wrapped-on-phone",
        "updated": "2026-11-26",
        "crumb": "AO3 Wrapped on your phone",
        "title": "AO3 Wrapped on iPhone & Android: No App Needed | FicWrapped",
        "h1": "How do I get AO3 Wrapped on my phone?",
        "description": "Make your AO3 Wrapped on an iPhone, iPad or Android phone: save the FicWrapped bookmark in Safari or Chrome, or paste your History pages. No password, no app.",
        "answer": "You can make your AO3 Wrapped on a phone in two ways. Save FicWrapped's bookmark code as a bookmark in Safari or Chrome and tap it while you're on AO3, or copy your AO3 History pages and paste them into FicWrapped one at a time. Neither needs an app or your password.",
        "image": ("ficwrapped-example-4-reader-type", "Example AO3 Wrapped reader-type card: The Slow Burn Devotee"),
        "body": """<p>Jump to: <a href="#iphone">iPhone or iPad</a> · <a href="#android">Android</a> · <a href="#paste">No bookmarks</a></p>
<h2 id="iphone">AO3 Wrapped on iPhone or iPad (Safari)</h2>
<ol>
<li>On <a href="/#phone">FicWrapped</a>, tap <b>Copy bookmark code</b>.</li>
<li>Tap the Share button, then <b>Add Bookmark</b>, and save.</li>
<li>Open Bookmarks, tap <b>Edit</b>, tap the bookmark you just made, rename it <b>AO3 Wrapped</b>, clear the address field and paste the code. Tap Done.</li>
<li>Open archiveofourown.org, log in, open Bookmarks and tap <b>AO3 Wrapped</b>.</li>
<li>When it's finished, tap <b>Open my Wrapped</b>, then <b>Share this card</b> to save cards to Photos or post them.</li>
</ol>
<h2 id="android">AO3 Wrapped on Android (Chrome)</h2>
<ol>
<li>On <a href="/#phone">FicWrapped</a>, tap <b>Copy bookmark code</b>.</li>
<li>Tap ⋮ then ☆ to bookmark the page, then tap <b>Edit</b>. Rename it <b>AO3 Wrapped</b> and paste the code into the URL field.</li>
<li>Open AO3 and log in. Tap the address bar, type <b>AO3 Wrapped</b>, and tap the bookmark in the list (the one with the star). Chrome only runs bookmark code this way, not from the bookmarks screen.</li>
</ol>
<h2 id="paste">No bookmarks: paste your History</h2>
<ol>
<li>On AO3, open your History (your name in the menu, then History).</li>
<li>Select all the text on the page and copy it.</li>
<li>On FicWrapped, tap the paste box under <a href="/#load">“No bookmarks? Paste your History instead”</a> and paste.</li>
<li>Go to the next History page and repeat until you reach fics from before the year started, then tap <b>Make my Wrapped</b>.</li>
</ol>
<p>Pasted text loses some detail: AO3's page doesn't say in plain text which tags are characters and which are additional tags, so the characters and tags cards are skipped. The bookmark gives the full set.</p>""",
        "faq": ["phone", "unfinished", "nopass"],
        "links": ["how-to-do-ao3-wrapped", "ao3-wrapped-without-password", "is-ao3-wrapped-safe"],
    },
    {
        "slug": "ao3-wrapped-without-password",
        "updated": "2026-11-29",
        "crumb": "AO3 Wrapped without a password",
        "title": "AO3 Wrapped Without Password: Tools Compared | FicWrapped",
        "h1": "Can I get AO3 Wrapped without giving my password?",
        "description": "Every AO3 Wrapped tool we could find, from BotHermione to Colab notebooks and browser extensions: which ask for your AO3 password, where they run and which work on a phone.",
        "answer": "Yes. AO3 Wrapped tools that run inside your own logged-in browser, such as bookmarklets and extensions, or that read History pages you paste, never receive your AO3 password. Websites, scripts and most Colab notebooks that log in for you do need it. FicWrapped uses a bookmarklet or paste, and its code is public.",
        "image": ("ficwrapped-example-5-summary", "Example AO3 Wrapped summary card laid out like an AO3 work header"),
        "body": """<h2>Five ways to make an AO3 Wrapped</h2>
<p>AO3 hides your History behind your login, so every AO3 Wrapped tool has to get at it somehow. These are the ways they do it.</p>
{METHODS}
<h2 id="tools">AO3 Wrapped tools, named</h2>
<p>Here are the AO3 Wrapped tools we could find and load, first listed on 26 November 2026, with what each one says about itself on its own page, repository or store listing. Rows we rechecked or added later say when. Where a page doesn't say something, the cell reads “Not stated” instead of a guess, and we haven't tested or audited any of them. Fan tools change and disappear often, so check a tool's own page before you use it.</p>
{TOOLS}
<p class="src">FicWrapped is our own tool; every other row comes from that tool's own page. None of these tools, including FicWrapped, is made by or affiliated with AO3 or the Organization for Transformative Works. Spotted a mistake or a tool we missed? Email hello@yansquared.com.</p>
<h2>How to tell whether a tool wants your login</h2>
<ul>
<li>It asks for your AO3 username and password, or for a “session cookie” or “_otwarchive_session” value: it logs in as you.</li>
<li>It asks you to log in on a page whose address isn't archiveofourown.org: don't.</li>
<li>It runs on AO3 itself while you're logged in, or only reads what you paste: it never sees your password. You're still trusting its code, so prefer tools whose code you can read.</li>
</ul>
<h2>If you already gave a tool your password</h2>
<p>Change your AO3 password from your account settings on archiveofourown.org. Changing it means the old password stops working anywhere you gave it.</p>
<h2>How FicWrapped does it</h2>
<p>The FicWrapped bookmark loads <a href="/c.js">a short script</a> into your AO3 tab. It reads only <code>/users/your-name/readings</code> (or, for the <a href="/ao3-wrapped-for-writers/">Writer's Edition</a>, your own <code>/users/your-name/stats</code> and <code>/users/your-name/works</code>), about one page a second, and hands the list to the FicWrapped tab you open. Nothing goes to a server. If you'd rather not run code on AO3 at all, <a href="/#load">paste your History pages</a> instead. The source is on <a href="https://github.com/helloyansquared/ficwrapped">GitHub</a>.</p>""",
        "faq": ["nopass", "whichpass", "tools", "password", "safe", "official"],
        "links": ["is-ao3-wrapped-safe", "how-to-do-ao3-wrapped", "ao3-wrapped-on-phone"],
    },
    {
        "slug": "ao3-wrapped-2025",
        "updated": "2026-11-29",
        "cta": "Make my 2026 Wrapped",
        "crumb": "AO3 Wrapped 2025",
        "title": "AO3 Wrapped 2025: Can You Still Get Last Year? | FicWrapped",
        "h1": "Can I still get my AO3 Wrapped for 2025?",
        "description": "You can make an AO3 Wrapped for 2025 or any earlier year, but it will be incomplete. Why AO3 History moves reread fics to the latest year, and how to do it.",
        "answer": "Partly. AO3 keeps only the last date you visited each work, so a 2025 Wrapped made now includes only fics you last opened in 2025. Anything you reopened in 2026 has moved to 2026. In FicWrapped, choose 2025 in the Year menu, or All time to include everything in your History.",
        "image": ("ficwrapped-example-1-cover", "Example AO3 Wrapped cover card for 2026"),
        "body": """<h2>Why last year's Wrapped is incomplete</h2>
<p>AO3 History has one line per work with the <i>last</i> time you visited it and a visit count. It doesn't keep a list of every visit. So:</p>
<ul><li>You read a fic in June 2025 and never opened it again: it counts for 2025.</li><li>You read a fic in June 2025 and reopened it in March 2026: it now counts only for 2026.</li><li>You deleted it from your History, or cleared your History: it's gone from both years.</li></ul>
<p>The more you reread, the more of your 2025 has moved into 2026.</p>
<h2>Last year's AO3 Wrapped notebook</h2>
<p>In December 2025, lynx-laurel shared an AO3 Wrapped 2025 notebook for Google Colab in an <a href="https://www.reddit.com/r/AO3/comments/1pd48sl/ao3_wrapped_2025/" rel="nofollow noopener">r/AO3 post</a>. On 29 November 2026 the notebook said at the top that the script no longer works because it seems Cloudflare has blocked Colab's IP address, and that its author is working on another version. FicWrapped doesn't run on Colab: its bookmark reads your History in your own logged-in AO3 tab. Other options are in the <a href="/ao3-wrapped-without-password/#tools">list of AO3 Wrapped tools</a>.</p>
<h2>How to make it</h2>
<ol>
<li>Add the bookmark from <a href="/">the home page</a> and open AO3 while logged in.</li>
<li>Click the bookmark and choose <b>2025</b> in the Year menu, or <b>All time</b> for your whole History.</li>
<li>Click <b>Read my History</b>. Earlier years take longer, because the bookmark reads through 2026 first.</li>
<li>Click <b>Open my Wrapped</b>.</li>
</ol>
<h2>Make next year's complete</h2>
<p>Save a copy of your History in late December, before you start rereading in January. The <a href="/ao3-history-export/">History export</a> page shows how.</p>""",
        "faq": ["lastyear", "months", "empty"],
        "links": ["how-to-do-ao3-wrapped", "ao3-history-export", "can-people-see-my-ao3-history"],
    },
    {
        "slug": "can-people-see-my-ao3-history",
        "updated": "2026-11-25",
        "crumb": "Who can see your AO3 History",
        "title": "Can Anyone See Your AO3 History? How to View It | FicWrapped",
        "h1": "Can other people see my AO3 History?",
        "description": "Only you can see your AO3 History, while logged in. Where to find it, what it records, and how to delete entries, clear it or switch it off.",
        "answer": "No. AO3 lets only the account owner open their History, and only while logged in, at archiveofourown.org/users/your-name/readings. It lists each work you opened, the last date you visited it and how many times. You can delete single entries, clear it, or switch it off in Preferences.",
        "image": None,
        "body": """<h2>Where to find your AO3 History</h2>
<p>Log in, click your name in the top menu and choose <b>History</b>, or go to <code>archiveofourown.org/users/your-name/readings</code>. AO3 shows 25 works per page, most recently visited first. <b>Marked for Later</b> is a tab on the same page.</p>
<h2>What AO3 History records</h2>
<ul><li>Each work you opened while logged in, once.</li><li>The last date you visited it, and how many times you've visited.</li><li>Whether the work has been updated since you last read it.</li><li>Works that were later deleted, as a date only.</li></ul>
<p>It doesn't record finished reads, and it doesn't record anything while you're logged out.</p>
<h2>Delete, clear or switch off History</h2>
<ul>
<li><b>One entry:</b> click <i>Delete from History</i> under the work.</li>
<li><b>Everything:</b> click <i>Clear History</i> at the top of the page. AO3 warns this can't be undone.</li>
<li><b>Stop recording:</b> Preferences → untick <i>Turn on History</i>. Works you visited while it was on are kept; switch it back on to see them.</li>
</ul>
<h2>Keep a copy</h2>
<p>AO3 has no export button for History. To save one, see <a href="/ao3-history-export/">how to export your AO3 History</a>. To see a year of it as cards, <a href="/">make your AO3 Wrapped</a>.</p>""",
        "faq": ["whosees", "where", "keepoff"],
        "links": ["ao3-history-export", "ao3-wrapped-2025", "how-to-do-ao3-wrapped"],
    },
    {
        "slug": "ao3-history-export",
        "updated": "2026-11-29",
        "crumb": "Export your AO3 History",
        "title": "How to Export Your AO3 History to CSV (2026) | FicWrapped",
        "h1": "Can I export my AO3 History?",
        "description": "AO3 has no export button for History or Marked for Later. How to save your AO3 History as a CSV spreadsheet or an offline page for free.",
        "answer": "AO3 has no export button for your History or Marked for Later list. To keep a copy, save each History page from your browser, or use FicWrapped's free bookmark to read them all at once and save them as a CSV spreadsheet or a searchable offline page, with a link to each fic.",
        "image": None,
        "body": """<h2>Why keep a copy</h2>
<ul><li>AO3 only stores History while it's switched on, and <i>Clear History</i> can't be undone.</li><li>AO3 was offline for about two and a half weeks in late 2026; a copy on your own device doesn't depend on the site being up.</li><li>A spreadsheet lets you sort and filter your reading in ways AO3's pages don't.</li></ul>
<h2>Free: save the pages yourself</h2>
<p>Open your History (see <a href="/can-people-see-my-ao3-history/">where to find it</a>), then use your browser's File → Save Page As on each page, 25 works at a time. It needs no tools, but it's slow for a big History.</p>
<h2>Free with FicWrapped</h2>
<ol>
<li>Add the bookmark from <a href="/">the home page</a> and open AO3 while logged in.</li>
<li>Click the bookmark, choose <b>All time</b> as the year, and tick <b>Also save my Marked for Later list</b>.</li>
<li>Click <b>Read my History</b>. Big histories take a few minutes; AO3 is read about one page a second.</li>
<li>Open your Wrapped and click <b>History CSV</b> or <b>Offline History page</b>, under <i>Keep a copy of your History</i>.</li>
</ol>
<h2>What the export includes</h2>
<p>For every work: last visited date, visit count, title, authors, fandoms, rating, categories, warnings, relationships, characters, additional tags, word count, chapters, complete or in progress, kudos, hits, language, whether it's marked for later or has an update, and the AO3 link. Deleted works are listed with their last-visited date only.</p>
<p>If you want the fics themselves, download them from AO3 and convert them with <a href="https://fictoepub.yansquared.com/">FicToEpub</a>.</p>""",
        "faq": ["stats", "empty", "free", "fictoepub"],
        "links": ["can-people-see-my-ao3-history", "ao3-wrapped-2025", "how-to-do-ao3-wrapped"],
    },
    {
        "slug": "is-ao3-wrapped-safe",
        "updated": "2026-11-29",
        "crumb": "Is AO3 Wrapped safe?",
        "title": "Is AO3 Wrapped Safe? What Each Tool Can See | FicWrapped",
        "h1": "Is AO3 Wrapped safe to use?",
        "description": "Is AO3 Wrapped safe? It depends on the method. What password sites, Colab notebooks, extensions, bookmarklets and paste tools can each see on your account.",
        "answer": "It depends on how the tool gets your History. Tools that ask for your AO3 password or session cookie can do anything your account can until you change your password. Tools that run in your own logged-in browser, or that you paste History into, never get your login. FicWrapped works the second way, and its code is public.",
        "image": None,
        "body": """<h2>What each kind of AO3 Wrapped tool can see</h2>
{METHODS}
<p>More detail and how to spot a tool that wants your login: <a href="/ao3-wrapped-without-password/">AO3 Wrapped without a password</a>.</p>
<h2>What FicWrapped's bookmark does</h2>
<ul>
<li>Loads two small files from ficwrapped.yansquared.com: <a href="/c.js">c.js</a> (the box you see) and <a href="/core.js">core.js</a> (reads the pages).</li>
<li>Fetches only <code>/users/your-name/readings</code> pages, about one a second, plus Marked for Later if you tick it. If you click Writer's Edition instead, it fetches only your own Statistics page and works list (<code>/users/your-name/stats</code> and <code>/users/your-name/works</code>). If you click Use my Bookmarks, it fetches only your own Bookmarks pages (<code>/users/your-name/bookmarks</code>).</li>
<li>Never opens a work, so it can't add works to your History or add hits. (AO3's <a href="https://archiveofourown.org/known_issues">Known Issues</a> page says unofficial scripts or browser extensions are a likely cause when works you never viewed appear in History.)</li>
<li>Passes the list to the FicWrapped tab you open with <code>postMessage</code>. No server receives it.</li>
<li>Doesn't read your password, cookies, messages, drafts or anything else on your account.</li>
</ul>
<p>The source is on <a href="https://github.com/helloyansquared/ficwrapped">GitHub</a>. If you'd rather not run any code on AO3, use <a href="/#load">paste mode</a>.</p>
<h2>Is AO3 itself safe right now?</h2>
<p>As of 27 November 2026: AO3 went offline on 29 October 2026, and on 30 October the Organization for Transformative Works (OTW), which runs AO3, said it had detected evidence of a security incident. AO3 came back on 15 November 2026 with some features temporarily switched off. In its 15 November update on the <a href="https://www.otwstatus.org/incidents/g12jnxck9g6h">OTW status page</a>, OTW said it has "no reason to believe that the user database was compromised, though we cannot rule out that possibility". It recommends you consider changing your AO3 password and make sure your account email is up to date, and change your password on any other site where you reused your AO3 password. OTW also said no AO3 data was deleted and that it was working with an outside security firm. FicWrapped never asks for your AO3 password, so changing it doesn't affect FicWrapped. For current advice, read OTW's own updates on its status page and the <a href="https://x.com/AO3_Status">@AO3_Status</a> account.</p>
<h2>General tips</h2>
<ul><li>Never give a third-party site your AO3 password.</li><li>If you already did, change your AO3 password so the old one stops working.</li><li>Be wary of “AO3 Wrapped” links in comments or fics that ask you to log in on a page that isn't archiveofourown.org.</li></ul>""",
        "faq": ["nopass", "safe", "blocked"],
        "links": ["ao3-wrapped-without-password", "how-to-do-ao3-wrapped", "can-people-see-my-ao3-history"],
    },
]
