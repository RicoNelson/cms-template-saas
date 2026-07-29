import { delay } from "./core";

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: "draft" | "review" | "published";
  author: string;
  category: string;
  tags: string[];
  updatedAt: string;
};

export type CmsPage = { id: string; title: string; path: string; status: "draft" | "published"; updatedAt: string };

export type MediaItem = {
  id: string;
  name: string;
  kind: "image" | "video" | "doc";
  size: string;
  uploadedAt: string;
  tone: string; // oklch bg for placeholder tile
};

export type Term = { id: string; name: string; slug: string; kind: "category" | "tag"; count: number };

// ponytail: hand-authored HTML composer, not a template engine — keeps body markup
// consistent (<p>/<h2>/<ul>) without retyping the same wrapper tags 24 times.
function body(intro: string, heading: string, points: string[], outro: string): string {
  return `<p>${intro}</p><h2>${heading}</h2><ul>${points.map((point) => `<li>${point}</li>`).join("")}</ul><p>${outro}</p>`;
}

const posts: Record<string, Post[]> = {
  meridian: [
    {
      id: "p1",
      title: "Summer logistics update",
      slug: "summer-logistics-update",
      excerpt: "A mid-year look at how our freight lanes, dwell times, and warehouse throughput have held up against a stronger-than-expected Q2.",
      body: body(
        "The second quarter pushed our network harder than we'd planned for, and it's worth taking stock of what worked.",
        "What moved the needle",
        [
          "Average dwell time at our three primary ports dropped to 1.8 days, down from 2.6 in Q1",
          "The Rotterdam-Antwerp lane absorbed a 22% volume increase without missing a single scheduled departure",
          "Warehouse throughput at our Antwerp facility hit a new monthly record in June",
        ],
        "None of this happens without the floor teams and carrier partners who kept freight moving through a genuinely busy quarter. We'll keep publishing these updates as the picture for Q3 comes into focus."
      ),
      status: "published",
      author: "Tomas Lindqvist",
      category: "Logistics",
      tags: ["freight", "warehousing"],
      updatedAt: "2026-07-26",
    },
    {
      id: "p2",
      title: "Reducing dwell time at the Rotterdam gateway",
      slug: "reducing-dwell-time-rotterdam-gateway",
      excerpt: "How a small change to our container release process cut average dwell time at Rotterdam by nearly a third.",
      body: body(
        "Dwell time at Rotterdam has been one of our most stubborn metrics for the past two years — until this spring.",
        "The fix was smaller than we expected",
        [
          "Pre-clearing customs documentation 48 hours before vessel arrival instead of 24",
          "Assigning a single dispatcher per vessel rather than rotating shifts mid-unload",
          "Syncing release notifications directly to trucking partners instead of routing through email",
        ],
        "The combined effect surprised us: a 31% reduction in average dwell time within six weeks, with no additional headcount. We're rolling the same process out to Antwerp next quarter."
      ),
      status: "published",
      author: "Tomas Lindqvist",
      category: "Logistics",
      tags: ["freight", "case-study"],
      updatedAt: "2026-06-14",
    },
    {
      id: "p3",
      title: "Customs compliance checklist for cross-border shipments",
      slug: "customs-compliance-checklist-cross-border",
      excerpt: "The documentation checklist our compliance team runs before any cross-border shipment leaves the yard.",
      body: body(
        "Customs delays are almost always a paperwork problem, not a freight problem — so we built a checklist to catch issues before they cost us a day at the border.",
        "What we check before every shipment",
        [
          "Commercial invoice values match the purchase order exactly, down to the currency",
          "HS codes are verified against the destination country's current tariff schedule",
          "Certificates of origin are signed and dated within the required window",
          "Any restricted or dual-use goods are flagged and pre-cleared separately",
        ],
        "It's a short list, but skipping any one item is the single most common cause of a held shipment. We review it quarterly as regulations shift."
      ),
      status: "published",
      author: "Priya Raman",
      category: "Logistics",
      tags: ["customs", "compliance"],
      updatedAt: "2026-05-30",
    },
    {
      id: "p4",
      title: "A look inside our Antwerp bonded warehouse",
      slug: "look-inside-antwerp-bonded-warehouse",
      excerpt: "A walkthrough of the bonded warehouse we opened in Antwerp earlier this year, and what it means for duty-deferred storage.",
      body: body(
        "Our Antwerp bonded warehouse has been quietly running for four months now, and it's changed how we think about duty-deferred storage for European clients.",
        "Why bonded storage matters here",
        [
          "Clients can hold inventory without paying import duty until it actually moves to market",
          "Re-export shipments skip a full customs cycle entirely",
          "We've cut average time-to-market for EU-bound goods by nine days",
        ],
        "This post is still in draft while we finalize photos of the new racking system — check back before we publish."
      ),
      status: "draft",
      author: "Tomas Lindqvist",
      category: "Logistics",
      tags: ["warehousing"],
      updatedAt: "2026-07-18",
    },
    {
      id: "p5",
      title: "How we vet new freight partners",
      slug: "how-we-vet-new-freight-partners",
      excerpt: "The five-stage review every new carrier goes through before a single container ships under their name.",
      body: body(
        "Adding a new freight partner isn't a decision we take lightly — a bad carrier relationship can cost us months of goodwill with clients.",
        "Our five-stage review",
        [
          "Financial health check and insurance verification",
          "Reference calls with at least three existing clients",
          "A trial shipment on a low-risk lane",
          "On-site audit of loading and safety practices",
          "Ninety-day performance review before any long-term contract",
        ],
        "Most carriers who make it through all five stages become long-term partners. The ones who don't usually fail at the trial shipment stage — which is exactly why it's there."
      ),
      status: "published",
      author: "Imani Weber",
      category: "Sourcing",
      tags: ["partnerships", "compliance"],
      updatedAt: "2026-06-02",
    },
    {
      id: "p6",
      title: "Q3 sourcing roadmap: Southeast Asia expansion",
      slug: "q3-sourcing-roadmap-southeast-asia",
      excerpt: "Draft notes on our plan to add three new sourcing partners across Vietnam and Indonesia this quarter.",
      body: body(
        "We've been sourcing out of Southeast Asia for years, but always through a single regional broker — that changes this quarter.",
        "What we're planning",
        [
          "Direct relationships with two textile mills in Ho Chi Minh City",
          "A trial run with an Indonesian furniture manufacturer",
          "Reducing broker markup on the region by an estimated 12-15%",
        ],
        "This is still a working draft — figures will be updated once the site visits in August are complete."
      ),
      status: "draft",
      author: "Imani Weber",
      category: "Sourcing",
      tags: ["q3-2026", "partnerships"],
      updatedAt: "2026-07-22",
    },
    {
      id: "p7",
      title: "Building resilient supplier relationships in volatile markets",
      slug: "building-resilient-supplier-relationships",
      excerpt: "What two years of tariff swings and shipping disruptions taught us about picking suppliers who can absorb a shock.",
      body: body(
        "The suppliers who've served us best over the past two years weren't always the cheapest — they were the ones who could absorb a shock without passing it straight to us.",
        "What resilience actually looks like",
        [
          "Diversified raw material sourcing rather than a single upstream dependency",
          "Transparent cost structures that let us plan around volatility instead of being surprised by it",
          "A track record of proactive communication when something upstream goes wrong",
        ],
        "In review with the sourcing team before we publish — a few of the supplier case studies still need sign-off."
      ),
      status: "review",
      author: "Priya Raman",
      category: "Sourcing",
      tags: ["partnerships", "sustainability"],
      updatedAt: "2026-07-10",
    },
    {
      id: "p8",
      title: "Freight rates cooled off in June — what it means for Q3",
      slug: "freight-rates-cooled-off-june-q3",
      excerpt: "Spot rates on our core lanes dropped for the first time since January. Here's how we're reading it heading into peak season.",
      body: body(
        "After five straight months of climbing spot rates, June brought the first real pullback — and it's worth understanding why before we plan Q3 budgets around it.",
        "Three things driving the shift",
        [
          "Capacity additions on the transpacific lane finally caught up to demand",
          "Fuel surcharges eased alongside a broader dip in bunker prices",
          "A handful of large importers pulled forward orders earlier than usual, easing the summer crunch",
        ],
        "We don't expect this to hold through peak season, but it buys some breathing room for contract negotiations happening this month."
      ),
      status: "published",
      author: "Rio Castellan",
      category: "Market Insights",
      tags: ["freight", "q3-2026"],
      updatedAt: "2026-07-05",
    },
    {
      id: "p9",
      title: "Container shortages: reading the market ahead of peak season",
      slug: "container-shortages-reading-market-peak-season",
      excerpt: "Early signals suggest another tight container market heading into Q4 — draft analysis ahead of our September planning call.",
      body: body(
        "It's early, but the same seasonal pattern that caught a lot of shippers off guard last year appears to be forming again.",
        "Signals we're watching",
        [
          "Empty container repositioning costs are up 8% month over month",
          "Carrier blank sailings on the transpacific have ticked up since late June",
          "Booking lead times from our top ten clients have started stretching past three weeks",
        ],
        "Still gathering data before this goes out — will update ahead of the September planning call."
      ),
      status: "draft",
      author: "Rio Castellan",
      category: "Market Insights",
      tags: ["freight"],
      updatedAt: "2026-07-24",
    },
    {
      id: "p10",
      title: "Meridian named top logistics partner by Nordic Textiles",
      slug: "meridian-named-top-logistics-partner-nordic-textiles",
      excerpt: "Nordic Textiles named Meridian its top logistics partner for the second year running, citing on-time performance and communication.",
      body: body(
        "We're proud to share that Nordic Textiles has named Meridian its top logistics partner for the second consecutive year.",
        "What they cited in the award",
        [
          "98.4% on-time delivery across all Nordic Textiles shipments in the past twelve months",
          "A dedicated account team that flagged and resolved a potential delay before it ever reached their floor",
          "Proactive rate transparency during a volatile freight year",
        ],
        "This kind of recognition only happens because of the floor and account teams who show up for a client every single week. Congratulations to everyone who worked this account."
      ),
      status: "published",
      author: "Jules Ferreira",
      category: "Company News",
      tags: ["case-study"],
      updatedAt: "2026-07-15",
    },
    {
      id: "p11",
      title: "Meridian's sustainability commitments for 2026",
      slug: "meridian-sustainability-commitments-2026",
      excerpt: "Our updated sustainability targets for the year, from fleet emissions to warehouse energy sourcing.",
      body: body(
        "We published our first sustainability report two years ago, and this year's commitments build directly on what we learned from it.",
        "This year's targets",
        [
          "Cut fleet emissions per shipment by 10% through route consolidation",
          "Source 40% of Antwerp warehouse energy from renewables by year end",
          "Eliminate single-use plastic packaging across all owned facilities",
        ],
        "We'll report progress against each of these targets at year end, the same way we did last year — publicly, including the ones we miss."
      ),
      status: "published",
      author: "Imani Weber",
      category: "Company News",
      tags: ["sustainability"],
      updatedAt: "2026-05-12",
    },
    {
      id: "p12",
      title: "Office update: welcoming five new hires this quarter",
      slug: "office-update-five-new-hires-this-quarter",
      excerpt: "A quick introduction to the five people who joined Meridian across logistics, sourcing, and finance this quarter.",
      body: body(
        "Growth has meant a busier hiring quarter than usual, and it felt worth introducing the newest faces around the office.",
        "Who joined us",
        [
          "Two logistics coordinators supporting the Antwerp warehouse expansion",
          "A sourcing analyst focused on the Southeast Asia roadmap",
          "A finance associate supporting accounts payable",
          "A customer success lead for our top-tier accounts",
        ],
        "Waiting on headshots from a couple of the new hires before this goes live — should be ready by next week."
      ),
      status: "review",
      author: "Jules Ferreira",
      category: "Company News",
      tags: ["case-study"],
      updatedAt: "2026-07-20",
    },
  ],
  northwind: [
    {
      id: "p1",
      title: "Shipment delayed: what we're doing about the Denver freight lane",
      slug: "shipment-delayed-denver-freight-lane",
      excerpt: "An update on the customs hold affecting our Denver freight lane and the rerouting plan we've put in place.",
      body: body(
        "Some of you have already heard from your account rep, but we wanted to put a public update out about the delay affecting our Denver lane.",
        "What happened and what we're doing",
        [
          "A customs hold at the border added roughly four days to transit on this route",
          "We've rerouted current shipments through our Salt Lake City hub as a temporary workaround",
          "Affected orders are being re-prioritized ahead of new bookings on the same lane",
        ],
        "We expect the lane back to normal within two weeks and will update this post as the situation develops."
      ),
      status: "published",
      author: "Hana Sato",
      category: "Distribution",
      tags: ["retail"],
      updatedAt: "2026-07-25",
    },
    {
      id: "p2",
      title: "New regional warehouse opening in Salt Lake City",
      slug: "new-regional-warehouse-salt-lake-city",
      excerpt: "Our new Salt Lake City facility opens next month, cutting delivery times across the Mountain West by up to two days.",
      body: body(
        "After eighteen months of planning, our new Salt Lake City distribution center opens its doors next month.",
        "What this changes for customers",
        [
          "Delivery times across the Mountain West region drop by one to two days",
          "Local stock of our top 200 SKUs, reducing reliance on cross-country shipments",
          "A dedicated will-call counter for regional retail partners",
        ],
        "We'll share opening-week details as the date gets closer — this has been a long time coming."
      ),
      status: "published",
      author: "Hana Sato",
      category: "Distribution",
      tags: ["hardware"],
      updatedAt: "2026-06-20",
    },
    {
      id: "p3",
      title: "Introducing our expanded fastener catalog",
      slug: "introducing-expanded-fastener-catalog",
      excerpt: "Over 400 new fastener SKUs are now available, filling gaps our retail partners have been asking about for months.",
      body: body(
        "Retail partners have been asking for a wider fastener range for a while now, and this update finally closes most of those gaps.",
        "What's new in the catalog",
        [
          "Over 400 new SKUs across stainless, galvanized, and specialty coatings",
          "Metric sizing added alongside standard imperial options",
          "Bulk pricing tiers extended down to smaller order quantities",
        ],
        "The full updated catalog is live now — reach out to your account rep for a printed copy if you'd prefer one."
      ),
      status: "published",
      author: "Owen Gallagher",
      category: "Product Updates",
      tags: ["hardware"],
      updatedAt: "2026-07-08",
    },
    {
      id: "p4",
      title: "How we're simplifying bulk ordering for retail partners",
      slug: "simplifying-bulk-ordering-retail-partners",
      excerpt: "A draft look at the new bulk order flow we're testing with a handful of retail partners this quarter.",
      body: body(
        "Bulk ordering has always meant a phone call and a spreadsheet for most of our retail partners — we're finally changing that.",
        "What we're testing",
        [
          "A saved-list reorder flow for recurring bulk purchases",
          "Volume pricing that updates automatically as quantities change",
          "Order approval routing for partners with multi-step purchasing",
        ],
        "Still in draft while we run the pilot with five partners — will publish once we've got early feedback to share."
      ),
      status: "draft",
      author: "Owen Gallagher",
      category: "Product Updates",
      tags: ["retail"],
      updatedAt: "2026-07-21",
    },
    {
      id: "p5",
      title: "Northgate Hardware bulk order: a partnership retrospective",
      slug: "northgate-hardware-bulk-order-retrospective",
      excerpt: "Looking back at how our largest single bulk order came together, and what it taught us about scaling fulfillment.",
      body: body(
        "Northgate Hardware's bulk order this spring was the largest single order we've fulfilled — and it stress-tested a few things we're glad we found early.",
        "What we learned",
        [
          "Our largest single-warehouse pick-and-pack run to date, at just under 40,000 units",
          "A gap in our forecasting model for orders above a certain size threshold",
          "Stronger coordination between sales and warehouse ops than we'd needed before",
        ],
        "Draft pending a quote from the Northgate team before we publish this one."
      ),
      status: "draft",
      author: "Rio Castellan",
      category: "Company News",
      tags: ["partnerships"],
      updatedAt: "2026-07-27",
    },
    {
      id: "p6",
      title: "Ridgeline Distributors: three years in",
      slug: "ridgeline-distributors-three-years-in",
      excerpt: "Three years into our partnership with Ridgeline Distributors, a look at what's changed and what hasn't.",
      body: body(
        "It's been three years since Ridgeline Distributors became one of our first major regional accounts, and it felt like a good moment to look back.",
        "The numbers behind the partnership",
        [
          "Order volume has grown roughly fourfold since the first year",
          "Average lead time has dropped from nine days to four",
          "Ridgeline now stocks over 600 of our SKUs across their four locations",
        ],
        "In review with the Ridgeline team for accuracy before this goes live."
      ),
      status: "review",
      author: "Hana Sato",
      category: "Company News",
      tags: ["partnerships", "hardware"],
      updatedAt: "2026-06-30",
    },
  ],
  atelier: [
    {
      id: "p1",
      title: "Autumn studio journal entry",
      slug: "autumn-studio-journal-entry",
      excerpt: "Notes from the studio as we begin sketching the autumn line — early fabric choices, first patterns, and a few false starts.",
      body: body(
        "It's early to be thinking about autumn in the middle of a warm July, but the studio always works two seasons ahead.",
        "What's on the table right now",
        [
          "First linen-wool blend swatches back from the mill, and they're close but not quite right yet",
          "Three silhouette sketches carried over from last season's fitting notes",
          "A first pattern draft for the coat that anchors the collection",
        ],
        "More journal entries to come as the pieces take shape — this season is starting to feel like one of our more considered ones."
      ),
      status: "published",
      author: "Lucia Moreau",
      category: "Studio Journal",
      tags: ["behind-the-scenes"],
      updatedAt: "2026-07-25",
    },
    {
      id: "p2",
      title: "Behind the scenes: our Lyon atelier",
      slug: "behind-the-scenes-lyon-atelier",
      excerpt: "A tour of the small Lyon workspace where every Atelier Verde piece is still cut and sewn by hand.",
      body: body(
        "We get asked often enough where things are actually made that it felt worth writing this down properly.",
        "Inside the space",
        [
          "A single cutting table shared by our two pattern makers",
          "Three sewing stations, each dedicated to a different stage of construction",
          "A small finishing corner where every piece gets its final hand-stitched details",
        ],
        "Draft is missing photos from this week's shoot — will finish once those come back from the editor."
      ),
      status: "draft",
      author: "Lucia Moreau",
      category: "Studio Journal",
      tags: ["behind-the-scenes"],
      updatedAt: "2026-07-12",
    },
    {
      id: "p3",
      title: "Introducing the Maison Rivoli capsule collection",
      slug: "introducing-maison-rivoli-capsule-collection",
      excerpt: "Our collaboration with Maison Rivoli launches this week — six pieces built around a single bolt of hand-dyed linen.",
      body: body(
        "Our collaboration with Maison Rivoli started with a single bolt of hand-dyed linen neither studio could quite let go of.",
        "The collection",
        [
          "Six pieces, each cut from the same dye lot to keep the color consistent across the line",
          "A shared silhouette language pulled from both studios' archives",
          "Limited to sixty numbered pieces total",
        ],
        "The full collection is live now — we don't expect it to stay available for long."
      ),
      status: "published",
      author: "Lucia Moreau",
      category: "Collections",
      tags: ["capsule-collection"],
      updatedAt: "2026-07-28",
    },
    {
      id: "p4",
      title: "Spring/Summer 2027 preview",
      slug: "spring-summer-2027-preview",
      excerpt: "A first look at the direction for Spring/Summer 2027, still in review before we share fabric details publicly.",
      body: body(
        "It's early, but a few press contacts have already asked for a preview of where Spring/Summer 2027 is heading.",
        "Early direction",
        [
          "A lighter, undyed palette compared to the last two seasons",
          "More emphasis on drape than structure across the core pieces",
          "A return to a smaller, more focused collection size",
        ],
        "In review with Lucia before we confirm any of this publicly — details may still shift."
      ),
      status: "review",
      author: "Rio Castellan",
      category: "Collections",
      tags: ["capsule-collection"],
      updatedAt: "2026-07-19",
    },
    {
      id: "p5",
      title: "Why we source linen from a single family mill",
      slug: "why-we-source-linen-single-family-mill",
      excerpt: "Every yard of linen we use comes from one mill in Normandy that's been family-run for four generations.",
      body: body(
        "Every yard of linen that goes into an Atelier Verde piece comes from one mill in Normandy, and that's entirely intentional.",
        "Why we haven't diversified",
        [
          "Four generations of the same family have refined the same retting and weaving process",
          "Traceability down to the specific field the flax was grown in",
          "A relationship close enough that we can request small custom dye lots",
        ],
        "It costs more than sourcing from a broker, and we've never once considered changing that."
      ),
      status: "published",
      author: "Lucia Moreau",
      category: "Sustainability",
      tags: ["linen"],
      updatedAt: "2026-06-08",
    },
    {
      id: "p6",
      title: "Our path to a closed-loop supply chain",
      slug: "our-path-to-closed-loop-supply-chain",
      excerpt: "A draft roadmap for what it would actually take to make Atelier Verde's supply chain fully closed-loop by 2028.",
      body: body(
        "Closed-loop is a phrase that gets used loosely in this industry, so before we commit to it publicly we wanted to map out what it would actually require.",
        "What's still unresolved",
        [
          "A take-back program for end-of-life garments that we haven't fully costed out yet",
          "Fabric offcut recycling, which our current mill partner can't yet support at our volume",
          "Packaging that's still partly virgin cardboard despite our supplier's promises",
        ],
        "Publishing this as a draft on purpose — we'd rather be honest about what's unsolved than wait until it's polished."
      ),
      status: "draft",
      author: "Lucia Moreau",
      category: "Sustainability",
      tags: ["linen", "behind-the-scenes"],
      updatedAt: "2026-07-23",
    },
  ],
};

const pages: Record<string, CmsPage[]> = {
  meridian: [
    { id: "pg1", title: "About Meridian", path: "/about", status: "published", updatedAt: "2026-04-02" },
    { id: "pg2", title: "Careers", path: "/careers", status: "published", updatedAt: "2026-06-10" },
    { id: "pg3", title: "Contact", path: "/contact", status: "published", updatedAt: "2026-03-15" },
    { id: "pg4", title: "Sustainability", path: "/sustainability", status: "published", updatedAt: "2026-05-12" },
    { id: "pg5", title: "Partners", path: "/partners", status: "draft", updatedAt: "2026-07-14" },
    { id: "pg6", title: "Press", path: "/press", status: "draft", updatedAt: "2026-07-21" },
  ],
  northwind: [
    { id: "pg1", title: "About Northwind", path: "/about", status: "published", updatedAt: "2026-05-01" },
    { id: "pg2", title: "Contact", path: "/contact", status: "published", updatedAt: "2026-03-22" },
    { id: "pg3", title: "Careers", path: "/careers", status: "draft", updatedAt: "2026-07-11" },
  ],
  atelier: [
    { id: "pg1", title: "About the Atelier", path: "/about", status: "published", updatedAt: "2026-04-18" },
    { id: "pg2", title: "Stockists", path: "/stockists", status: "published", updatedAt: "2026-06-25" },
    { id: "pg3", title: "Contact", path: "/contact", status: "draft", updatedAt: "2026-07-09" },
  ],
};

const TONES = [
  "oklch(0.88 0.05 35)",
  "oklch(0.85 0.06 80)",
  "oklch(0.82 0.04 150)",
  "oklch(0.86 0.05 250)",
  "oklch(0.84 0.06 20)",
  "oklch(0.87 0.03 200)",
  "oklch(0.83 0.05 300)",
  "oklch(0.89 0.04 60)",
];

function tone(i: number): string {
  return TONES[i % TONES.length];
}

const media: Record<string, MediaItem[]> = {
  meridian: [
    { id: "m1", name: "antwerp-warehouse-exterior.jpg", kind: "image", size: "3.2 MB", uploadedAt: "2026-07-18", tone: tone(0) },
    { id: "m2", name: "container-yard-drone.mp4", kind: "video", size: "142 MB", uploadedAt: "2026-07-02", tone: tone(1) },
    { id: "m3", name: "q3-freight-report.pdf", kind: "doc", size: "620 KB", uploadedAt: "2026-07-24", tone: tone(2) },
    { id: "m4", name: "rotterdam-gateway.jpg", kind: "image", size: "2.8 MB", uploadedAt: "2026-06-14", tone: tone(3) },
    { id: "m5", name: "fleet-livery-2026.jpg", kind: "image", size: "4.1 MB", uploadedAt: "2026-05-20", tone: tone(4) },
    { id: "m6", name: "customs-checklist.pdf", kind: "doc", size: "180 KB", uploadedAt: "2026-05-30", tone: tone(5) },
    { id: "m7", name: "supplier-handshake.jpg", kind: "image", size: "1.9 MB", uploadedAt: "2026-06-02", tone: tone(6) },
    { id: "m8", name: "warehouse-tour.mp4", kind: "video", size: "98 MB", uploadedAt: "2026-04-28", tone: tone(7) },
    { id: "m9", name: "nordic-textiles-award.jpg", kind: "image", size: "2.3 MB", uploadedAt: "2026-07-15", tone: tone(0) },
    { id: "m10", name: "sustainability-report-2026.pdf", kind: "doc", size: "2.1 MB", uploadedAt: "2026-05-12", tone: tone(1) },
    { id: "m11", name: "logistics-team-offsite.jpg", kind: "image", size: "3.6 MB", uploadedAt: "2026-06-20", tone: tone(2) },
    { id: "m12", name: "bonded-warehouse-floor.jpg", kind: "image", size: "2.7 MB", uploadedAt: "2026-07-18", tone: tone(3) },
    { id: "m13", name: "freight-rates-chart.png", kind: "image", size: "640 KB", uploadedAt: "2026-07-05", tone: tone(4) },
    { id: "m14", name: "onboarding-deck.pdf", kind: "doc", size: "1.4 MB", uploadedAt: "2026-04-10", tone: tone(5) },
    { id: "m15", name: "facility-timelapse.mp4", kind: "video", size: "210 MB", uploadedAt: "2026-03-22", tone: tone(6) },
    { id: "m16", name: "holiday-card-2025.jpg", kind: "image", size: "1.1 MB", uploadedAt: "2025-12-15", tone: tone(7) },
  ],
  northwind: [
    { id: "m1", name: "denver-freight-lane.jpg", kind: "image", size: "2.6 MB", uploadedAt: "2026-07-25", tone: tone(0) },
    { id: "m2", name: "fastener-catalog-2026.pdf", kind: "doc", size: "3.4 MB", uploadedAt: "2026-07-08", tone: tone(1) },
    { id: "m3", name: "salt-lake-warehouse.jpg", kind: "image", size: "3.1 MB", uploadedAt: "2026-06-20", tone: tone(2) },
    { id: "m4", name: "bulk-order-flow.mp4", kind: "video", size: "76 MB", uploadedAt: "2026-07-21", tone: tone(3) },
    { id: "m5", name: "hardware-lineup.jpg", kind: "image", size: "2.2 MB", uploadedAt: "2026-06-05", tone: tone(4) },
    { id: "m6", name: "retail-partner-kit.pdf", kind: "doc", size: "890 KB", uploadedAt: "2026-05-18", tone: tone(5) },
    { id: "m7", name: "ridgeline-anniversary.jpg", kind: "image", size: "1.8 MB", uploadedAt: "2026-06-30", tone: tone(6) },
    { id: "m8", name: "warehouse-walkthrough.mp4", kind: "video", size: "124 MB", uploadedAt: "2026-04-14", tone: tone(7) },
  ],
  atelier: [
    { id: "m1", name: "lyon-atelier-tour.mp4", kind: "video", size: "88 MB", uploadedAt: "2026-07-12", tone: tone(0) },
    { id: "m2", name: "linen-swatch-01.jpg", kind: "image", size: "1.4 MB", uploadedAt: "2026-07-25", tone: tone(1) },
    { id: "m3", name: "capsule-lookbook.pdf", kind: "doc", size: "5.2 MB", uploadedAt: "2026-07-28", tone: tone(2) },
    { id: "m4", name: "maison-rivoli-lookbook.jpg", kind: "image", size: "3.9 MB", uploadedAt: "2026-07-28", tone: tone(3) },
    { id: "m5", name: "studio-workbench.jpg", kind: "image", size: "2.1 MB", uploadedAt: "2026-06-08", tone: tone(4) },
    { id: "m6", name: "ss2027-moodboard.jpg", kind: "image", size: "2.9 MB", uploadedAt: "2026-07-19", tone: tone(5) },
    { id: "m7", name: "closed-loop-diagram.pdf", kind: "doc", size: "420 KB", uploadedAt: "2026-07-23", tone: tone(6) },
    { id: "m8", name: "atelier-team-portrait.jpg", kind: "image", size: "2.4 MB", uploadedAt: "2026-05-02", tone: tone(7) },
  ],
};

const terms: Record<string, Term[]> = {
  meridian: [
    { id: "cat-logistics", name: "Logistics", slug: "logistics", kind: "category", count: 4 },
    { id: "cat-sourcing", name: "Sourcing", slug: "sourcing", kind: "category", count: 3 },
    { id: "cat-market-insights", name: "Market Insights", slug: "market-insights", kind: "category", count: 2 },
    { id: "cat-company-news", name: "Company News", slug: "company-news", kind: "category", count: 3 },
    { id: "tag-freight", name: "freight", slug: "freight", kind: "tag", count: 4 },
    { id: "tag-customs", name: "customs", slug: "customs", kind: "tag", count: 1 },
    { id: "tag-warehousing", name: "warehousing", slug: "warehousing", kind: "tag", count: 2 },
    { id: "tag-sustainability", name: "sustainability", slug: "sustainability", kind: "tag", count: 2 },
    { id: "tag-partnerships", name: "partnerships", slug: "partnerships", kind: "tag", count: 3 },
    { id: "tag-case-study", name: "case-study", slug: "case-study", kind: "tag", count: 3 },
    { id: "tag-compliance", name: "compliance", slug: "compliance", kind: "tag", count: 2 },
    { id: "tag-q3-2026", name: "q3-2026", slug: "q3-2026", kind: "tag", count: 2 },
  ],
  northwind: [
    { id: "cat-distribution", name: "Distribution", slug: "distribution", kind: "category", count: 2 },
    { id: "cat-product-updates", name: "Product Updates", slug: "product-updates", kind: "category", count: 2 },
    { id: "cat-company-news", name: "Company News", slug: "company-news", kind: "category", count: 2 },
    { id: "tag-hardware", name: "hardware", slug: "hardware", kind: "tag", count: 3 },
    { id: "tag-retail", name: "retail", slug: "retail", kind: "tag", count: 2 },
    { id: "tag-partnerships", name: "partnerships", slug: "partnerships", kind: "tag", count: 2 },
  ],
  atelier: [
    { id: "cat-studio-journal", name: "Studio Journal", slug: "studio-journal", kind: "category", count: 2 },
    { id: "cat-collections", name: "Collections", slug: "collections", kind: "category", count: 2 },
    { id: "cat-sustainability", name: "Sustainability", slug: "sustainability", kind: "category", count: 2 },
    { id: "tag-linen", name: "linen", slug: "linen", kind: "tag", count: 2 },
    { id: "tag-capsule-collection", name: "capsule-collection", slug: "capsule-collection", kind: "tag", count: 2 },
    { id: "tag-behind-the-scenes", name: "behind-the-scenes", slug: "behind-the-scenes", kind: "tag", count: 3 },
  ],
};

export async function getPosts(orgId: string): Promise<Post[]> {
  await delay();
  return [...(posts[orgId] ?? posts.meridian)];
}

export async function getPost(orgId: string, id: string): Promise<Post | undefined> {
  await delay();
  return (posts[orgId] ?? posts.meridian).find((p) => p.id === id);
}

export async function getPages(orgId: string): Promise<CmsPage[]> {
  await delay();
  return [...(pages[orgId] ?? pages.meridian)];
}

export async function getMedia(orgId: string): Promise<MediaItem[]> {
  await delay();
  return [...(media[orgId] ?? media.meridian)];
}

export async function getTerms(orgId: string): Promise<Term[]> {
  await delay();
  return [...(terms[orgId] ?? terms.meridian)];
}
