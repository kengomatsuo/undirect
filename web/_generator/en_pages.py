"""English-only pages: articles for the questions people ask about Safari pop-ups and redirects.

They have no translations and no hreflang other than "en" and "x-default". PAGES is the one list
of them: generate.py builds each page, its footer link, its sitemap entry, its dates in the
JSON-LD and its llms.txt line from it.

Every fact about Safari or another product was read from the page linked beside it:
  Apple, "Block pop-ups in Safari on iPhone" (Settings > Apps > Safari > Block Pop-ups), read
    2026-11-07, 2026-11-20, and 2026-12-24 (iOS 18 and later). The CMA browser market
    report figures 8.11 and 8.12 document the Settings layout on iOS 17 and iOS 18.
  Apple, "Block pop-up ads and windows in Safari" (102524): the iPhone and Mac settings,
    Fraudulent Website Warning, fake close buttons, Shift at launch, adware steps, notifications.
  Apple, Safari User Guide for Mac: "Allow or block pop-ups" (Allow, Block, Block and Notify,
    "Blocking pop-ups might also block some content you want to see") and "Change Tabs settings".
  Apple, iPhone User Guide: "Open and close tabs" (Open Links > In Background), "Get extensions"
    (Settings > Apps > Safari > Extensions, Manage Extensions), "Hide distractions when browsing".
  MDN, Window.open(): pop-up windows "must be opened in direct response to user input".
  App Store listings, through https://itunes.apple.com/lookup?id=<id>&country=us and each listing
    page for in-app purchases and compatibility, read 2026-11-20: 1Blocker 1365531024, AdGuard
    1047223162, AdGuard Mini for Mac 1440147259, Ghostery 6504861501, TabGuard 6756740309,
    Tab Blocker 6759275389, RedirectWeb 1571283503, Undirect 6810513194.
  Vendor pages read 2026-11-20: 1blocker.com (filters, 50,000 trackers, platforms),
    adguard.com/en/adguard-ios/overview.html (more than 50 filters, DNS).
  How Undirect judges a tap: docs/redirect-mechanism.md and docs/rules-and-record.md.
Copy names no country or place (owner's rule), so prices are given as the App Store shows them in dollars.
"""

READ = "20 November 2026"
COMPARISONS_READ = "22 December 2026"
SAFARI_NAVIGATION_MINIMUM = "26.2"
ONEBLOCKER_PRICE = "Free for one category. Premium is $2.99 a month, $14.99 a year or $39.99 once."
ONEBLOCKER_PRICING = "https://support.1blocker.com/en/articles/9311943-1blocker-premium"

SAFARI_GUIDE = "https://support.apple.com/guide/iphone/block-pop-ups-ipha49a83ae8/ios"
SAFARI_ARTICLE = "https://support.apple.com/en-us/102524"
SAFARI_SETTINGS_HISTORY = "https://assets.publishing.service.gov.uk/media/67d1abd1a005e6f9841a1d94/Final_decision_report1.pdf#page=410"
MOBILE_SAFARI_SETTINGS = "Settings, Safari on iOS and iPadOS 17; Settings, Apps, Safari on 18 and later"
MAC_POPUPS = "https://support.apple.com/guide/safari/block-pop-ups-sfri40696/mac"
MAC_TABS = "https://support.apple.com/guide/safari/tabs-ibrw1045/mac"
IPHONE_TABS = "https://support.apple.com/guide/iphone/open-and-close-tabs-iph489b9313f/ios"
IPHONE_EXTENSIONS = "https://support.apple.com/guide/iphone/get-extensions-iphab0432bf6/ios"
IPHONE_DISTRACTIONS = "https://support.apple.com/guide/iphone/hide-distractions-when-browsing-iph7778f2888/ios"
MDN_OPEN = "https://developer.mozilla.org/en-US/docs/Web/API/Window/open"
ONEBLOCKER = "https://apps.apple.com/us/app/1blocker-ad-blocker/id1365531024"
ONEBLOCKER_SITE = "https://1blocker.com/"
ADGUARD = "https://apps.apple.com/us/app/adguard-ad-blocker-for-safari/id1047223162"
ADGUARD_MINI = "https://apps.apple.com/us/app/adguard-ad-blocker-for-safari/id1440147259"
ADGUARD_SITE = "https://adguard.com/en/adguard-ios/overview.html"
GHOSTERY = "https://apps.apple.com/us/app/ghostery-adblocker-for-privacy/id6504861501"
TABGUARD = "https://apps.apple.com/us/app/tabguard/id6756740309"
TAB_BLOCKER = "https://apps.apple.com/us/app/tab-blocker/id6759275389"
REDIRECTWEB = "https://apps.apple.com/us/app/redirectweb-smart-url-router/id1571283503"
SOURCE = "https://github.com/kengomatsuo/undirect"


def ext(url, text):
    return f'<a href="{url}" rel="noopener">{text}</a>'


def cost(price):
    return f"{price} once" if price else "a one-time price"


def table(head, rows, first_col="Feature"):
    """A comparison table: head is the column titles after the row-title column, rows are tuples."""
    ths = "".join(f'<th scope="col">{h}</th>' for h in head)
    trs = "\n".join("<tr><th scope=\"row\">%s</th>%s</tr>" % (r[0], "".join(f"<td>{c}</td>" for c in r[1:])) for r in rows)
    return f"""<div class="table-wrap"><table class="compare">
<thead><tr><th scope="col"><span class="sr">{first_col}</span></th>{ths}</tr></thead>
<tbody>
{trs}
</tbody></table></div>"""


def stop_safari_redirects(price, badge):
    price_line = f" It costs {price}, paid once." if price else ""
    return {
        "title": "How to stop Safari redirects and pop-ups on iPhone",
        "description": "Stop Safari redirects on iPhone after a tap, on page load or after the Back button. Close the unwanted tab and choose the fix for what triggered it.",
        "h1": "How to stop Safari redirects and pop-ups on iPhone",
        "sub": "Close the unwanted tab using Safari’s tab overview. To stop it happening again, first check whether the redirect followed a tap, happened when the page loaded, or sent you away after you pressed the Back button.",
        "body": f"""<section><h2>What to do if Safari keeps redirecting</h2>
<ul>
<li><strong>The current tab jumps to an ad when you tap Play or a link.</strong> Close that tab from Safari’s tab overview if it keeps sending you back to the ad. Open a fresh tab and type the address of the site you meant to visit.</li>
<li><strong>An extra ad tab appears.</strong> Close the extra tab in Safari. Leave Block Pop-ups on and check the original tab before trying again.</li>
<li><strong>The current tab redirects as it loads or after you press the Back button.</strong> Close it, then type the address you meant to visit in a fresh tab. If this happens on one site, avoid reopening the bad tab. Undirect can stop that kind of cross-site redirect on Safari {SAFARI_NAVIGATION_MINIMUM} or later.</li>
<li><strong>A sign-in window you requested is missing.</strong> <a href="#allow-sign-in">Check what blocked the sign-in and allow it on that site</a>.</li>
</ul>
<p><a href="/fr-fr/what-is/" lang="fr" hreflang="fr-FR">En français : redirections et fausses alertes dans Safari</a>.</p></section>
<section><h2>Turn on Safari's Block Pop-ups</h2>
<p>Open Safari’s settings ({MOBILE_SAFARI_SETTINGS}), then turn on Block Pop-ups and Fraudulent Website Warning. You can also search for Safari in Settings. Apple's article on pop-ups also warns that some of them draw a fake close button, so when in doubt close the tab instead of tapping the X. Sources: {ext(SAFARI_GUIDE, "iPhone User Guide")}, {ext(SAFARI_ARTICLE, "Apple Support article 102524")} and {ext(SAFARI_SETTINGS_HISTORY, "the documented Settings layouts on iOS 17 and 18")}. </p>
<p>Setting up Safari on a child’s iPhone or iPad? The <a href="/parents/">printable Safari guide for parents and carers</a> walks through four free settings.</p></section>
<section><h2>What that setting does not stop</h2>
<p>Apple describes the switch in a few lines and leaves its limits unlisted. These four situations can get past the switch, which is why a phone with Block Pop-ups on can still end up somewhere you did not choose:</p>
<ul>
<li>A page that sends the tab you are reading to a different address.</li>
<li>An invisible layer that catches your tap and opens something with it.</li>
<li>A link that is rewritten between the press and the release.</li>
<li>A blank tab opened in the background while the one you were reading is pointed somewhere else.</li>
</ul>
<p>Why the switch lets these through, and what each of Safari's other settings covers, is on <a href="/safari-popups-still-open/">Block Pop-ups is on, and Safari still opens ad pages</a>. If the trouble is tabs, read <a href="/stop-safari-new-tabs/">how to stop Safari opening new tabs by itself</a>.</p></section>
<section><h2>Undirect covers that part</h2>
<p>Undirect is a Safari extension for iPhone, iPad and Mac. It removes click-catching overlays, restores swapped links, and looks for signs that a new window belongs to the page, such as a sign-in that returns to the same site.</p>
<p>Open Undirect in Safari to turn it on for your current site. It runs on iOS and iPadOS 17 or later. Stopping an unwanted cross-site redirect that happens without a click or after pressing Back requires Safari {SAFARI_NAVIGATION_MINIMUM} or later on iPhone, iPad or Mac.{price_line}</p>
<div class="cta-row">{badge}</div>
<p><a href="/safari-popup-blockers/">Compare Safari pop-up and redirect blockers</a>.</p></section>
<section id="allow-sign-in"><h2>Allow a sign-in window in Safari</h2>
<p>Stay on the original website after pressing Sign in. Open Undirect from Safari’s page menu on iPhone or iPad, or from the toolbar on Mac. If the destination is marked Blocked, check that its address belongs to the sign-in provider you expected. In the menu beside that destination, choose <strong>Allowed on this site</strong>, then try signing in again. That choice applies to this destination from the current site.</p>
<p>If Safari itself blocked the window on Mac, open Safari Settings, choose Websites, then Pop-up Windows. With <strong>Block and Notify</strong>, you can show that blocked window from the address bar. To keep allowing pop-ups from that website, choose <strong>Allow</strong> beside its name. {ext(MAC_POPUPS, "Apple’s guide to website pop-up settings")}</p>
</section>
<section><h2>Try an unwanted tab and a sign-in window</h2>
<p><a href="/watch/">Watch an unwanted Safari tab open and see how to guard the site</a>.</p>
<ol>
<li>Leave Safari’s Block Pop-ups setting on. Open the <a href="/tap-test/">Tap Test</a> and note which cases get through with Undirect off.</li>
<li>Turn on Undirect for the test sites from Safari’s page menu, or set it to guard every site while testing. Run the test again. Use the <strong>Tab-under</strong> case to check whether your click opens an unwanted tab.</li>
<li>Run the <strong>Sign-in window</strong> check too. It should open the demo sign-in window after you press the button. The test uses a made-up site and requires no real credentials.</li>
</ol></section>""",
    }


def popups_still_open(price, badge):
    settings = table(["Where it is", "What it stops", "What still gets past"], [
        ("Block Pop-ups", MOBILE_SAFARI_SETTINGS,
         "A window a page opens without a tap", "A tab opened on your tap, a redirect, a swapped link"),
        ("Pop-up Windows", "Mac: Safari, Settings, Websites, at the bottom of the list",
         "The same, set per website: Allow, Block, or Block and Notify",
         "The same. Apple adds that blocking pop-ups \"might also block some content you want to see\""),
        ("Fraudulent Website Warning", f"{MOBILE_SAFARI_SETTINGS}. Mac: Safari, Settings, Security",
         "Warns you when you visit a fraudulent website", "It warns about a page; it does not stop a tab opening"),
        ("Hide Distracting Items", "iPhone: the page menu at the left of the address bar",
         "Menus and other parts of a page that you pick, one by one", "Anything you have not picked on that page"),
        ("Extensions", f"{MOBILE_SAFARI_SETTINGS}, then Extensions. Mac: Safari, Settings, Extensions",
         "An extension you do not recognise, once you turn it off", "Nothing on its own: it is a list to check"),
    ], first_col="Setting")
    return {
        "title": "How to stop persistent pop-up ads in Safari",
        "description": "Close Safari pop-up ads safely and find the right fix when they keep opening with Block Pop-ups on. Includes steps for iPhone, iPad and Mac.",
        "h1": "How to stop pop-up ads in Safari when Block Pop-ups is on",
        "sub": "Close the ad from Safari’s tab overview. If it keeps coming back, check Safari’s settings and whether it appears after a tap, on one site, or across multiple sites.",
        "wide": True,
        "body": f"""<section><h2>Close the ad safely</h2>
<p>Use Safari’s tab controls to close the ad, or use the address bar to go to a different site. Some ads draw a fake close button inside the page. On iPhone or iPad, tap the top edge of the screen to bring back the address bar if it has disappeared. See {ext(SAFARI_ARTICLE, "Apple’s guide to persistent pop-ups")}.</p>
<p>If a tap opens an ad tab or sends the current tab away, use the <a href="/stop-safari-redirects/">Safari redirect guide</a> to match the fix to what happened. If ads open across unrelated sites on a Mac, check Safari’s extensions and installed apps using the Mac steps below.</p></section>
<section><h2>Why Block Pop-ups lets them through</h2>
<p>Safari's pop-up blocker, like the one in every current browser, stops a window that a page opens on its own. A window opened in direct response to your tap is allowed, because an ordinary link that opens in a new tab works the same way. Mozilla's reference for web developers puts the rule plainly: pop-up windows "must be opened in direct response to user input" ({ext(MDN_OPEN, "MDN, Window.open()")}).</p>
<p>Ad scripts are written around that rule. We took one pop network's script apart in September 2026, and it did nothing until a real press landed somewhere on the page. Then it spent that press on its own tab, and Safari saw a tab you had asked for.</p>
<p>So the ad pages that reach you with the switch on arrive in one of these ways:</p>
<ul>
<li>A tab opened with your tap. The page lays a transparent layer over itself, or listens for any press at all, and opens the ad as if you had clicked a link to it.</li>
<li>A redirect. The page sends the tab you are reading to another address, which is a trip to a new page and no pop-up at all.</li>
<li>A swapped link. A link changes its address between the moment your finger lands and the moment it lifts.</li>
<li>A pop-under. A new tab opens behind the one you are reading, and you find it only when you close the page in front.</li>
</ul></section>
<section><h2>What each Safari setting covers</h2>
<p>Every setting here is free and worth turning on. None of them checks what your tap was aimed at, which is the gap the ad pages above use.</p></section>
{settings}
<section><p>Sources:{ext(SAFARI_GUIDE, "Block pop-ups in Safari on iPhone")}, {ext(MAC_POPUPS, "Allow or block pop-ups in Safari on Mac")}, {ext(SAFARI_ARTICLE, "Block pop-up ads and windows in Safari")}, {ext(IPHONE_DISTRACTIONS, "Hide distractions when browsing")} and {ext(IPHONE_EXTENSIONS, "Get extensions")}, all Apple, read {READ}.</p></section>
<section><h2>If pop-ups keep coming on a Mac</h2>
<p>Apple's Mac guide says that if you block pop-ups on a site and still see them there, you may have unwanted software on the Mac. The steps in Apple's article:</p>
<ul>
<li>Update macOS, or restart the Mac if it is already up to date. macOS removes known malware when it restarts.</li>
<li>Look in the Applications folder for apps you do not remember installing, and delete them.</li>
<li>In Safari, open Settings, then Extensions, and turn off or remove any extension you do not need.</li>
<li>To stop Safari reopening last session's windows and tabs, quit it, then hold Shift while you open it again.</li>
</ul>
<p>Pop-ups on the Lock Screen or in Notification Center are something else: they are notifications from a website you once clicked Allow on. Apple's {ext(SAFARI_ARTICLE, "article on pop-ups")} links to the steps for managing them on a Mac.</p></section>
<section><h2>What stops the rest</h2>
<p>Undirect watches the tap. On a site where you switch it on, it removes an invisible layer before your tap lands, puts back a link that changed while you pressed, and lets a new tab open only where your press pointed. If a redirect rides your tap, the tab is sent back and that address is blocked in Safari, so the next try never loads. The popup lists the destinations Undirect detects, blocked or not. It costs {cost(price)}, with no subscription, for iPhone, iPad and Mac.</p>
<p>It pairs with a content blocker such as 1Blocker, AdGuard or Ghostery, which stops known ad and tracker addresses from loading. The two cover different things: 1Blocker's own listing says "not all ads can be blocked", and the ones that get through are the ones Undirect is built for.</p>
<div class="cta-row">{badge}</div>
<p><a href="/watch/">Watch how Undirect stops an unwanted tab</a>, then <a href="/demo/">try Undirect on the demo sites</a>, made-up pages that misbehave on purpose. You can also compare <a href="/safari-popup-blockers/">seven pop-up and redirect blockers with prices</a>.</p></section>""",
    }


def stop_new_tabs(price, badge):
    return {
        "title": "Stop Safari opening new tabs on iPhone and Mac",
        "description": "Find out why Safari opens new tabs by itself or when you tap a link. Change the right setting on iPhone, iPad and Mac, and stop unwanted tabs.",
        "h1": "How to stop Safari opening new tabs by itself",
        "sub": "Close the unwanted tab and turn on Safari’s pop-up blocker. If new tabs keep opening when you tap a link, check whether the website is taking that tap. If tabs open across unrelated sites, check your extensions.",
        "body": f"""<section><h2>What is opening the tabs</h2>
<ul>
<li>A tab that appears right after you tap something on a page, often behind the page you are reading, was opened by the page. When it hides behind, it is called a pop-under.</li>
<li>Tabs that open without a tap on one website can come from that page’s scripts. Turn on pop-up blocking, or check that the website is set to Block on Mac.</li>
<li>Tabs that keep opening across unrelated websites may come from an extension or, on a Mac, from unwanted software. Check the extensions and apps you installed.</li>
<li>Old tabs that come back when Safari starts are Safari restoring your last session.</li>
</ul></section>
<section><h2>On iPhone and iPad</h2>
<p>Open Safari’s settings ({MOBILE_SAFARI_SETTINGS}) and turn on Block Pop-ups. That stops a page opening a window without a tap.</p>
<p>In the same screen, tap Extensions and read the list. Apple's guide asks you to check the extensions you have installed and make sure you know what they do, so turn off any you do not recognise. To turn one off for a single site, tap the page menu at the left of the address bar in Safari, then Manage Extensions.</p>
<p>Open Links, also in Safari’s settings, decides what happens to a link you open in a new tab. Apple describes In Background as the way to stay on the current page when you do that. It is a choice about your own links and blocks nothing. Sources: {ext(SAFARI_GUIDE, "Block pop-ups")}, {ext(IPHONE_EXTENSIONS, "Get extensions")} and {ext(IPHONE_TABS, "Open and close tabs")}, Apple's iPhone User Guide.</p></section>
<section><h2>On a Mac</h2>
<p>In Safari, choose Safari, then Settings, then Websites, and click Pop-up Windows at the bottom of the list on the left. Set "When visiting other websites" to Block, or to Block and Notify if you would like to see what was stopped and open it yourself. A site listed under Configured Websites keeps its own setting.</p>
<p>The Tabs pane has two settings that change where a new tab shows up without stopping it. "Open pages in tabs instead of windows" chooses between a tab and a window. "When a new tab or window opens, make it active" brings the new one to the front; with it off, the new tab stays behind the page you are reading.</p>
<p>If new tabs keep opening across unrelated sites after you turn on pop-up blocking, check the Extensions pane in Safari's settings and the Applications folder for anything you did not install, and update macOS, which removes known malware when it restarts. To open Safari without last session's tabs, quit it and hold Shift while you open it again. Sources: {ext(MAC_POPUPS, "Allow or block pop-ups")}, {ext(MAC_TABS, "Change Tabs settings")} and {ext(SAFARI_ARTICLE, "Block pop-up ads and windows in Safari")}, Apple, read {READ}.</p></section>
<section><h2>Tabs a page opens when you tap</h2>
<p>No setting above stops this one. Browsers allow a window opened in direct response to your tap ({ext(MDN_OPEN, "MDN, Window.open()")}), since a link that opens in a new tab works the same way. A page that waits for your tap can open its ad tab, and Block Pop-ups lets it through.</p>
<p>It takes a Safari extension that knows where your tap was aimed.</p>
<p>Undirect lets a new tab open only where your press pointed, so a tab aimed at an ad is stopped even when your own tap set it off, while the links you meant to open still work. If a sign-in you need is blocked, follow the steps to <a href="/stop-safari-redirects/#allow-sign-in">allow that sign-in destination</a>. It also removes the invisible layers that catch taps, sends back a redirect that rides one, and lists the destinations it detects. It costs {cost(price)} for iPhone, iPad and Mac.</p>
<p>Two free extensions handle tabs more bluntly: {ext(TAB_BLOCKER, "Tab Blocker")} stops every new tab on a site you switch it on for, and {ext(TABGUARD, "TabGuard")} blocks tabs a script opens on its own, while its Smart Mode lets through a tab opened by your click.</p>
<div class="cta-row">{badge}</div>
<p>Seven options, with prices, are on <a href="/safari-popup-blockers/">Safari pop-up and redirect blockers compared</a>. <a href="/watch/">Watch Undirect keep a guarded site on the page you chose</a>, then try an unwanted tab and a sign-in window in the <a href="/tap-test/">Tap Test</a>.</p></section>""",
    }


def blockers_compared(price, badge):
    undirect_price = cost(price).capitalize() if price else "Paid once"
    overview = table(["Best for", "Price", "How it works", "Runs on"], [
        ('<a href="#undirect">Undirect</a> (ours)', "Taps that land on ad pages, links that change under your finger, tabs you did not open",
         f"{undirect_price}, one purchase for iPhone, iPad and Mac",
         "Watches each tap and lets the page go only where you pressed", "iPhone, iPad, Mac"),
        ('<a href="#1blocker">1Blocker</a>', "Ads, trackers and cookie notices",
         ONEBLOCKER_PRICE,
         "Filter lists of known ad and tracker addresses", "iPhone, iPad, Mac, Vision Pro"),
        ('<a href="#adguard">AdGuard</a>', "Ads, including YouTube, and filtering beyond Safari",
         "Free; Pro sold in the app", "Filter lists, plus DNS filtering for other apps", "iPhone, iPad; Mac through AdGuard Mini"),
        ('<a href="#ghostery">Ghostery</a>', "Seeing who tracks you on each site",
         "Free; optional contributions", "Filter lists and tracker reports", "iPhone, iPad, Mac"),
        ('<a href="#tabguard">TabGuard</a>', "Tabs a script opens on its own", "Free", "Blocks new tabs and windows by mode", "iPhone, iPad"),
        ('<a href="#tab-blocker">Tab Blocker</a>', "A site where you never want a new tab", "Free", "One switch per site that stops all new tabs", "iPhone, iPad"),
        ('<a href="#safari">Safari\'s own settings</a>', "Windows a page opens with no tap at all", "Free, built in",
         "Blocks a window that was not opened by your tap", "iPhone, iPad, Mac"),
    ], first_col="Option")
    return {
        "title": "Compare Safari pop-up and redirect blockers",
        "description": "Compare seven Safari pop-up and redirect blockers by which tabs, redirects and ads they stop, what they cost and where they run.",
        "h1": "Safari pop-up and redirect blockers compared",
        "sub": "Most ad pages that get past Safari today ride on a tap you made. Here are seven tools, what each one actually stops, and which to use for the problem you have.",
        "wide": True,
        "body": f"""{overview}
<section><h2>Which one fits</h2>
<ul>
<li>Your tap lands on an ad page, a tab opens behind the one you are reading, or a link takes you somewhere it did not say: Undirect. Of the seven listings, it is the only one that says it removes an invisible layer before your tap lands and puts back a link rewritten mid-tap.</li>
<li>Banners, video ads, trackers or cookie notices are what bother you: a content blocker, 1Blocker, AdGuard or Ghostery.</li>
<li>One site opens tabs you never want, and you are happy to lose its new-tab links too: Tab Blocker.</li>
</ul>
<p>A content blocker and Undirect do different jobs, so most people who are tired of ad pages run one of each. Safari's own settings are free and worth switching on whatever else you use.</p></section>
<section id="undirect"><h2>Undirect</h2>
<p>We make Undirect, a Safari extension for iPhone, iPad and Mac built for the ad pages that come in through your own tap. On a site where you switch it on, it removes an invisible layer before your tap lands, puts back a link rewritten between the press and the release, and lets a new tab open only where your press pointed. Undirect looks for signs a window is part of a sign-in. If it blocks a sign-in you wanted, follow the steps to <a href="/stop-safari-redirects/#allow-sign-in">allow that sign-in destination</a>.</p>
<p>If a redirect rides your tap, the tab is sent back and that address is blocked in Safari, so the next attempt never loads. The popup lists the destinations Undirect detects, blocked or not. You can allow or block each one on that site or everywhere.</p>
<p>It costs {cost(price)}: no subscription, no in-app purchase, and one purchase covers iPhone, iPad and Mac. It runs without an account, analytics or a server, and the {ext(SOURCE, "source code")} is public. It works beside whatever content blocker you already use.</p>
<div class="cta-row">{badge}</div>
<p>Try both an unwanted tab and a sign-in window in the <a href="/tap-test/">Tap Test</a>.</p></section>
<section><h2>Why pay when blockers are free</h2>
<p>The free tools here are good at what they target. Content blockers stop addresses that are on a list, and Safari stops windows a page opens with no tap. The pop networks we studied wait for a real press and spend it on their own tab, which is the one case neither of those checks ({ext(MDN_OPEN, "MDN: a window opened in response to user input is allowed")}). Undirect is built for that case, it costs {cost(price)} for every device you own, and you never pay again.</p></section>
<section id="1blocker"><h2>1Blocker</h2>
<p>A well-made content blocker for iPhone, iPad, Mac and Vision Pro, around since 2015. It gives Safari filter lists for ads, more than 50,000 trackers, cookie notices and chat pop-ups, and Safari does the blocking. {ext(ONEBLOCKER_PRICING, "See 1Blocker’s current plans")} or {ext(ONEBLOCKER, "open its App Store listing")}.</p>
<p>It filters ads and trackers on the sites you browse. Its listing says "not all ads can be blocked", since some pages use techniques Safari content blockers cannot reach. A pop script missing from its lists can still spend your tap on an ad tab, and that is where Undirect comes in. <a href="/compare/#1blocker">Undirect and 1Blocker side by side</a>.</p></section>
<section id="adguard"><h2>AdGuard</h2>
<p>A content blocker with more than 50 filter lists, and DNS filtering that reaches apps outside Safari. Its listing names banners, pop-ups, autoplay videos, YouTube ads and trackers. The iPhone and iPad app offers free Safari filtering. Paid features include DNS protection for traffic outside Safari. On a Mac it is a separate app, {ext(ADGUARD_MINI, "AdGuard Mini")} ({ext(ADGUARD, "App Store")}, {ext(ADGUARD_SITE, "adguard.com")}).</p>
<p>AdGuard’s filters help with ads and trackers. Add Undirect if the page takes your tap and opens an unwanted tab. <a href="/compare/#adguard">Undirect and AdGuard side by side</a>.</p></section>
<section id="ghostery"><h2>Ghostery</h2>
<p>A free, open-source blocker for Safari on iPhone, iPad and Mac. Its listing says it blocks ads and pop-ups, YouTube and Facebook included, removes cookie consent pop-ups and shows which trackers each site runs ({ext(GHOSTERY, "App Store")}).</p>
<p>Good for: seeing and stopping trackers, at no cost. It needs iOS 18.7 or macOS 14.6, and like the other blockers here it works from filter lists rather than from where your tap was aimed.</p></section>
<section id="tabguard"><h2>TabGuard</h2>
<p>A free Safari extension for tabs, with three modes: Block All, Smart Mode, which its listing says allows your clicks and blocks tabs a script opens, and Allow All ({ext(TABGUARD, "App Store")}).</p>
<p>Good for: scripts that open tabs on their own. Smart Mode lets a tab through when your click opened it, and a tab opened with your click is exactly what pop networks wait for.</p></section>
<section id="tab-blocker"><h2>Tab Blocker</h2>
<p>A free extension that stops a site opening new tabs once you switch it on there, and does nothing elsewhere ({ext(TAB_BLOCKER, "App Store")}).</p>
<p>Good for: a site where you never want a new tab. It stops every new tab on that site, the links you meant to open in one included.</p></section>
<section id="safari"><h2>Safari's own settings</h2>
<p>Block Pop-ups on iPhone and iPad ({MOBILE_SAFARI_SETTINGS}) and Pop-up Windows on a Mac (Safari, Settings, Websites) stop windows a page opens without your tap, and Fraudulent Website Warning flags known fraudulent sites. Turn them on; they cost nothing. A window opened on your tap counts as one you asked for, which is how most ad pages get past them: <a href="/safari-popups-still-open/">why Safari still opens ads with Block Pop-ups on</a>.</p></section>
<section><h2>A name you may see that is not a blocker</h2>
<p>RedirectWeb comes up in searches for a Safari redirect blocker. Its listing describes a URL router that sends links where your rules say, for example Google Maps links to Apple Maps ({ext(REDIRECTWEB, "App Store")}).</p></section>
<section><h2>Stop the ad pages that ride your taps</h2>
<p>Undirect costs {cost(price)} for iPhone, iPad and Mac, and runs beside the blocker you already have.</p>
<div class="cta-row">{badge}</div>
<p>Product details and prices checked against the linked listings and publisher sites on {COMPARISONS_READ}. Prices can vary by storefront.</p></section>""",
    }


def compare(price, badge):
    undirect_price = f"{price}, paid once" if price else "Paid once"
    rows = [
        ("Stops ad tabs opened with your tap", "Yes: a new tab opens only where you pressed", "Its listing does not say so", "Its listing does not say so", "No: a window opened on your tap is allowed"),
        ("Removes invisible layers that catch taps", "Yes, before your tap lands", "Not listed", "Not listed", "No"),
        ("Puts back a link rewritten mid-tap", "Yes", "Not listed", "Not listed", "No"),
        ("Blocks ads, banners and trackers", "Not its job: run it beside 1Blocker or AdGuard", "Yes, by filter list", "Yes, by filter list", "No"),
        ("Shows what a page tried", "Detected destinations, blocked or not", "Its site says the Mac app shows how many companies tried to track you", "Statistics of blocked ads and trackers", "Block and Notify on Mac shows a blocked pop-up"),
        ("You decide per site", "Allow or block each address, on one site or everywhere", "Allowlist a site", "Allowlists, blocklists, your own rules", "Per website on Mac"),
        ("Works on iPhone, iPad and Mac", "Yes", "Yes, plus Vision Pro", "iPhone and iPad; Mac through AdGuard Mini", "Yes"),
        ("No account needed", "Yes; no analytics, no server, source public", "Yes", "Yes; open source", "Part of Safari"),
        ("Price", undirect_price + ", every device", ONEBLOCKER_PRICE, "Free; Pro sold in the app", "Free"),
    ]
    head = ["Undirect", ext(ONEBLOCKER, "1Blocker"), ext(ADGUARD, "AdGuard"), "Safari Block Pop-ups"]
    return {
        "title": "Undirect vs 1Blocker vs AdGuard for Safari",
        "description": "Compare how Undirect, 1Blocker and AdGuard stop ad tabs, redirects and ads in Safari on iPhone, iPad and Mac, and when to combine them.",
        "h1": "Undirect vs 1Blocker vs AdGuard",
        "sub": "1Blocker and AdGuard stop ads they know about. Undirect stops the page that takes your tap: the layer you cannot see, the link that changes under your finger, the tab you did not open.",
        "wide": True,
        "body": f"""{table(head, rows)}
<section><h2>Two different jobs</h2>
<p>A content blocker hands Safari a list of ad and tracker addresses before a page loads, and Safari refuses them. That clears banners and trackers well, and it is why 1Blocker and AdGuard are worth having. It cannot see what a page does with your tap, and pop networks are built around that: the script we took apart in September 2026 did nothing until a real press landed, then spent the press on its own tab. 1Blocker's own listing says "not all ads can be blocked" with Safari's content blocking.</p>
<p>Undirect runs in the page and acts at the moment you press. It removes the layer that would catch the tap, puts back a link that changed while you pressed, and lets a new tab open only where your press pointed. If a redirect rides your tap, the tab is sent back and the address is blocked in Safari, so the next try never loads.</p></section>
<section id="1blocker"><h2>Undirect and 1Blocker</h2>
<p>Keep 1Blocker for ads and trackers. Its free plan enables one filter category at a time, and {ext(ONEBLOCKER_PRICING, 'Premium')} allows several. Add Undirect for pages that still take your click and send you somewhere you did not choose.</p></section>
<section id="adguard"><h2>Undirect and AdGuard</h2>
<p>AdGuard is free for Safari ad blocking, with Pro sold in the app, and its DNS filtering reaches apps outside Safari. If you already run it and pages still open where you did not tap, that is the part Undirect covers. Undirect’s popup shows detected destinations. Review what it blocked and allow a destination when you need it.</p></section>
<section><h2>Paid once, for every device</h2>
<p>Undirect costs {cost(price)}. No subscription and no in-app purchase, and one purchase covers iPhone, iPad and Mac. It runs without an account, analytics or a server, and its {ext(SOURCE, "source code")} is public. It is off on a site until you press its toolbar button there, so it only acts where you asked it to.</p>
<div class="cta-row">{badge}</div>
<p>See all seven tools on <a href="/safari-popup-blockers/">Safari pop-up and redirect blockers compared</a>, read <a href="/stop-safari-redirects/">how to stop Safari redirects on iPhone</a>, or open the <a href="/tap-test/">Tap Test</a> to compare an unwanted tab with a sign-in window.</p></section>
<section><h2>Sources</h2>
<p>{ext(SAFARI_GUIDE, "Apple: Block pop-ups in Safari on iPhone")}; {ext(MAC_POPUPS, "Apple: Allow or block pop-ups in Safari on Mac")}; {ext(MDN_OPEN, "MDN: Window.open()")}; {ext(ONEBLOCKER, "1Blocker on the App Store")} and {ext(ONEBLOCKER_SITE, "1blocker.com")}; {ext(ADGUARD, "AdGuard Ad Blocker for Safari on the App Store")}; Undirect's own App Store page. Product details and prices checked on {COMPARISONS_READ}. Prices can vary by storefront.</p></section>""",
    }


# slug -> footer label, what the page holds (for llms.txt), first published, last changed, builder
PAGES = {
    "stop-safari-redirects/": dict(label="Stop Safari redirects", published="2026-11-07", modified="2026-12-24",
                                   note="what Safari's Block Pop-ups setting covers, what it misses, and what covers the rest",
                                   build=stop_safari_redirects),
    "safari-popups-still-open/": dict(label="Pop-ups still opening", published="2026-11-20", modified="2026-12-24",
                                      note="how to close Safari pop-up ads safely, why they keep opening, and which fixes to try on iPhone, iPad and Mac",
                                      build=popups_still_open),
    "stop-safari-new-tabs/": dict(label="Stop new tabs", published="2026-11-20", modified="2027-01-01",
                                  note="how to stop Safari opening new tabs by itself on iPhone, iPad and Mac, by what is opening them",
                                  build=stop_new_tabs),
    "safari-popup-blockers/": dict(label="Pop-up blockers compared", published="2026-11-20", modified="2026-12-24",
                                   note="Undirect, 1Blocker, AdGuard, Ghostery, TabGuard, Tab Blocker and Safari's settings, with prices, what each stops and which fits which problem",
                                   build=blockers_compared),
    "compare/": dict(label="Undirect vs 1Blocker and AdGuard", published="2026-11-07", modified="2026-12-22",
                     note="Undirect beside 1Blocker, AdGuard and Safari's Block Pop-ups: content blockers stop known ads, Undirect stops the page that takes your tap",
                     build=compare),
}
SLUGS = list(PAGES)
LABEL = {s: p["label"] for s, p in PAGES.items()}
BUILDERS = {s: p["build"] for s, p in PAGES.items()}
