export type Category = 'Music Venue' | 'Restaurant' | 'Bar' | 'Café' | 'Shops & Hangouts'

export type Relic = {
  id: string
  name: string
  category: Category
  /** Display string; may be approximate, e.g. "c. 1985". Omitted when unknown. */
  opened?: string
  /** Year it closed. Omitted when still open or not yet verified. */
  closedYear?: number
  /** Defaults to 'closed'. 'open' = still standing landmark; 'unverified' = status needs checking. */
  status?: 'closed' | 'open' | 'unverified'
  address?: string
  /** [lng, lat], approximate. */
  coords: [number, number]
  story: string
  nowThere: string
  /** Short "only a true Austinite knows" line for the popup. */
  insider: string
  /** Optional image URL for the popup. */
  image?: string
  /** Per-relic emoji override (defaults to the category emoji). */
  emoji?: string
  /** Its sign hangs at Sign Bar: original, reproduction, or not specified in coverage. */
  signBar?: 'original' | 'reproduction' | 'unspecified'
  /** Anything still unconfirmed: dates, address, status. */
  verify?: string
}

export const CATEGORY_EMOJI: Record<Category, string> = {
  'Music Venue': '🎸',
  Restaurant: '🍔',
  Bar: '🍺',
  'Café': '☕',
  'Shops & Hangouts': '🛍️',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  'Music Venue': '#e8243c', // Texas red
  Restaurant: '#f5f3ee', // lone-star white
  Bar: '#3a7bff', // bright Texas blue
  'Café': '#9cc3ff', // bluebonnet
  'Shops & Hangouts': '#ff8a96', // pale red
}

export const SIGN_BAR_COLOR = '#ff2d4a' // neon red

export const emojiFor = (r: Relic) => r.emoji ?? CATEGORY_EMOJI[r.category]

/** "1970–1980", "1939 · still open", "closed (year unverified)", etc. */
export function lifespan(r: Relic): string {
  const status = r.status ?? 'closed'
  if (status === 'open') return `${r.opened ? `${r.opened} · ` : ''}still open`
  if (status === 'unverified') return `${r.opened ? `${r.opened} · ` : ''}status unverified`
  if (r.closedYear) return `${r.opened ?? '?'}–${r.closedYear}`
  return `${r.opened ? `${r.opened}–` : ''}closed (year unverified)`
}

/** Signs reported at Sign Bar whose original location isn't mapped yet (address unknown, so not guessed). */
export const SIGN_BAR_UNMAPPED: string[] = [
  'Tomato Gourmet Pizza Co',
  'Daruma Ramen',
  'Gypsy Picnic Trailer Food Fest',
  'Metcalf BBQ',
  "Billy's Uncle Brewque",
  'Graceland Grocery',
  'Red Fez',
  "Bone Daddy's",
  'The Local Post Pub',
  'The Ruckus',
  'ACL Music Fest "Welcome to Zilker Park" & Fest Store',
  'Krugers Jewelers',
  "Leal's Tires",
  'I Heart Video (shipping-container installation)',
]

/** The bar in far East Austin where retired Austin signs now hang. */
export const SIGN_BAR: Relic = {
  id: 'sign-bar',
  name: 'Sign Bar',
  category: 'Bar',
  opened: '2023',
  status: 'open',
  address: '9909 FM 969, Bldg 3',
  coords: [-97.6268, 30.2677],
  emoji: '🪧',
  story:
    'A bar in far East Austin that opened June 16, 2023 with 75+ retired signs from beloved Austin spots, run by FBR Management (Matt Luckie and Max Moreland). Some signs are originals; others are faithful reproductions.',
  nowThere: 'Open: this is where the old signs went.',
  insider: "Walk in past Taco Xpress's Maria statue and you're basically at a family reunion for dead Austin.",
}

// Coordinates are approximate. Stories are hedged where the record is fuzzy.
export const RELICS: Relic[] = [
  {
    id: 'vulcan-gas-company',
    name: 'Vulcan Gas Company',
    category: 'Music Venue',
    opened: '1967',
    closedYear: 1970,
    address: '316 Congress Ave',
    coords: [-97.7438, 30.2654],
    story:
      "Austin's first real psychedelic ballroom, where the 13th Floor Elevators and a young Johnny Winter played under trippy light shows and Gilbert Shelton–style posters. It barely lasted three years, but it proved Austin had an audience for weird, loud music.",
    nowThere: 'Downtown Congress Avenue storefronts; nothing marks the spot.',
    insider: "If you have an original Vulcan poster, you're sitting on Austin's psychedelic family silver.",
  },
  {
    id: 'armadillo-world-hq',
    name: 'Armadillo World Headquarters',
    category: 'Music Venue',
    opened: '1970',
    closedYear: 1980,
    address: '525½ Barton Springs Rd',
    coords: [-97.7497, 30.2592],
    story:
      'A cavernous former National Guard armory where hippies and rednecks met over Willie, Waylon, Springsteen and Zappa. The Armadillo basically invented cosmic cowboy Austin and the "Live Music Capital" idea. It closed on New Year\'s Eve 1980.',
    nowThere: 'An office building; a small historical marker remembers it.',
    insider: "Ask anyone over 65 where they were the night the Armadillo closed. They'll tell you.",
  },
  {
    id: 'liberty-lunch',
    name: 'Liberty Lunch',
    category: 'Music Venue',
    opened: '1975',
    closedYear: 1999,
    address: '405 W 2nd St',
    coords: [-97.7484, 30.2648],
    story:
      "A half-roofed, sweaty, beloved hall on city-owned land that hosted everyone from reggae bands to a pre-fame Nirvana. When the lease went to a tech company's downtown campus, its last shows felt like a wake for old Austin.",
    nowThere: 'Office towers in the Second Street District, near City Hall.',
    insider: 'Bring a poncho: the roof was famously only half there.',
  },
  {
    id: 'austin-opry-house',
    name: 'Austin Opry House',
    category: 'Music Venue',
    opened: '1977',
    closedYear: 1990,
    address: '200 Academy Dr',
    coords: [-97.7475, 30.2495],
    story:
      "Willie Nelson's South Austin concert hall, carved out of an old hotel complex on Academy Drive. Concerts wound down sometime around the late '80s or early '90s (accounts differ), but the building stayed in the music business.",
    nowThere: 'Recording studios and offices in the same complex.',
    insider: "Willie's own hall, on the same South Austin hill where people still record today.",
  },
  {
    id: 'club-foot',
    name: 'Club Foot',
    category: 'Music Venue',
    opened: '1980',
    closedYear: 1987,
    address: '110 E 4th St',
    coords: [-97.7423, 30.2664],
    story:
      "The new-wave and punk counterweight to cosmic cowboy Austin, booking touring acts like the Police and hometown weirdos alike. It's remembered as the place where '80s Austin got its edge.",
    nowThere: 'Redeveloped downtown blocks on 4th Street.',
    insider: 'When Austin was all cosmic cowboys, this is where the new-wave kids went to dance.',
  },
  {
    id: 'electric-lounge',
    name: 'Electric Lounge',
    category: 'Music Venue',
    opened: '1993',
    closedYear: 1999,
    address: '302 Bowie St',
    coords: [-97.7525, 30.2668],
    story:
      'A cozy, art-strewn indie club in a warehouse district that no longer exists. It was famous for intimate shows and couches, and it closed as downtown west of Lamar started its condo boom.',
    nowThere: 'High-rise residential towers near the Seaholm district.',
    insider: "Couches, art and loud guitars in a warehouse district that's all glass towers now.",
  },
  {
    id: 'sound-exchange',
    name: 'Sound Exchange',
    category: 'Shops & Hangouts',
    emoji: '💿',
    opened: 'c. 1985',
    closedYear: 2003,
    address: '2100 Guadalupe St',
    coords: [-97.7419, 30.2838],
    story:
      'A scrappy indie record store on the Drag, best known today for the wall Daniel Johnston painted in 1993: the frog from "Hi, How Are You". The store went, but Austin fought to keep the mural.',
    nowThere: 'The "Hi, How Are You" mural is still there; say hi.',
    insider: 'The store is gone but the frog stayed. Say hi to Jeremiah on your way down the Drag.',
  },
  {
    id: 'steamboat',
    name: 'Steamboat',
    category: 'Music Venue',
    opened: '1977',
    closedYear: 2004,
    address: '403 E 6th St',
    coords: [-97.7392, 30.2672],
    story:
      'A long, narrow Sixth Street club that kept booking local rock and blues bands long after the street turned toward shot bars. For a lot of bands it was the gig you got before you got big.',
    nowThere: 'Another Sixth Street bar.',
    insider: 'The last real rock room on Dirty Sixth before the shot bars took over.',
  },
  {
    id: 'tower-records-drag',
    name: 'Tower Records (the Drag)',
    category: 'Shops & Hangouts',
    emoji: '💿',
    opened: 'c. 1980s',
    closedYear: 2006,
    address: '2402 Guadalupe St',
    coords: [-97.742, 30.2876],
    story:
      'The big yellow-and-red record store across from campus, where UT students lost whole afternoons in the import racks. It went down with the national chain when Tower was liquidated in 2006.',
    nowThere: 'Retail storefronts on Guadalupe.',
    insider: 'Losing an afternoon in the import racks was a UT core requirement.',
  },
  {
    id: 'las-manitas',
    name: 'Las Manitas Avenue Café',
    category: 'Restaurant',
    opened: '1981',
    closedYear: 2008,
    address: '211 Congress Ave',
    coords: [-97.7446, 30.2637],
    story:
      'The Pérez sisters\' breakfast spot, where politicians, activists and musicians ate migas side by side. Its closing to make room for a downtown hotel project became a symbol of the "Austin is losing itself" argument.',
    nowThere: 'Lower Congress redevelopment; the planned hotel took years to happen.',
    insider: 'Migas next to a state senator next to a punk drummer: that was a normal Tuesday.',
  },
  {
    id: 'les-amis',
    name: 'Les Amis',
    category: 'Café',
    opened: 'c. 1970',
    closedYear: 2009,
    address: '24th & San Antonio St',
    coords: [-97.7445, 30.2873],
    story:
      'A shaggy West Campus patio café with slow service and cheap beer, which became a cult favorite after showing up in Slacker. It famously gave way to a chain coffee shop.',
    nowThere: 'A chain coffee shop, later redeveloped. Very on-the-nose.',
    insider: 'Slow service, cheap beer, and a cameo in Slacker. Then it became a chain coffee shop.',
  },
  {
    id: 'emos-red-river',
    name: "Emo's (Red River)",
    category: 'Music Venue',
    opened: '1992',
    closedYear: 2011,
    address: '603 Red River St',
    coords: [-97.736, 30.2675],
    story:
      "The punk club at the corner of Sixth and Red River with the outdoor stage, free shows and a permanent smell of spilled Lone Star. It anchored the Red River scene for nearly twenty years before moving to a bigger room on Riverside.",
    nowThere: 'Other Red River bars; Emo\'s lives on at a larger venue in East Riverside.',
    insider: 'Free shows, the outdoor stage, and a floor that never quite dried.',
  },
  {
    id: 'highland-mall',
    name: 'Highland Mall',
    category: 'Shops & Hangouts',
    opened: '1971',
    closedYear: 2015,
    address: '6001 Airport Blvd',
    coords: [-97.7155, 30.3282],
    story:
      "Austin's first big indoor mall, where generations of kids went for back-to-school clothes and first dates. It faded slowly once newer malls opened, and the last stores closed in 2015.",
    nowThere: 'Austin Community College\'s Highland campus, in a mall makeover.',
    insider: "First jobs, first dates, back-to-school shopping. Now it's a college, which feels about right.",
  },
  {
    id: 'threadgills-north',
    name: "Threadgill's (North Lamar)",
    category: 'Restaurant',
    signBar: 'unspecified',
    opened: '1933',
    closedYear: 2018,
    address: '6416 N Lamar Blvd',
    coords: [-97.7228, 30.3369],
    story:
      "Kenneth Threadgill's old gas station turned beer joint, where a young Janis Joplin sang at Wednesday-night hoots in the '60s. Later it became a chicken-fried-steak institution, until it closed in 2018.",
    nowThere: 'Redeveloped; the old building and neon are gone.',
    insider: 'Janis Joplin sang at the Wednesday hoots here before anyone outside Texas knew her name.',
    verify: 'Which Threadgill\'s location\'s sign is at Sign Bar?',
  },
  {
    id: 'threadgills-whq',
    name: "Threadgill's World HQ",
    category: 'Restaurant',
    signBar: 'unspecified',
    opened: '1996',
    closedYear: 2020,
    address: '301 W Riverside Dr',
    coords: [-97.7502, 30.2588],
    story:
      "Threadgill's second home, right beside the old Armadillo site, and full of Armadillo memorabilia: a shrine to the shrine. It closed in 2020, making the Armadillo's ghost a little harder to find.",
    nowThere: 'Slated for redevelopment along booming Riverside Drive.',
    insider: 'A shrine to the Armadillo, built right next door to where the Armadillo stood.',
    verify: 'Which Threadgill\'s location\'s sign is at Sign Bar?',
  },
  {
    id: 'huts-hamburgers',
    name: "Hut's Hamburgers",
    category: 'Restaurant',
    opened: '1939',
    status: 'open',
    signBar: 'reproduction',
    address: '807 W 6th St',
    coords: [-97.7511, 30.2703],
    story:
      'One of Austin\'s oldest burger joints, with neon, college pennants and burgers named after rock-and-roll stars. The original on West Sixth is still open, so this one is a living landmark, not a ghost.',
    nowThere: 'Still open on West Sixth. A reproduction of its sign hangs at Sign Bar.',
    insider: 'Two-for-one burger night was a UT tradition, and everyone had an opinion about which named burger was best.',
    verify: 'Founding year (1939) is from memory; confirm.',
  },
  {
    id: 'shady-grove',
    name: 'Shady Grove (Barton Springs Rd)',
    category: 'Restaurant',
    signBar: 'unspecified',
    opened: '1992',
    closedYear: 2021,
    address: '1624 Barton Springs Rd',
    coords: [-97.762, 30.2628],
    story:
      'A big pecan-shaded patio on Barton Springs Road, with Airstream-trailer kitsch and the long-running "Unplugged at the Grove" summer concerts. After nearly three decades it lost its spot around 2021 (exact date hedged), and the patio crowd scattered.',
    nowThere: 'The Barton Springs Road site is gone; only patio memories remain.',
    verify: 'Closing year (around 2021) unconfirmed.',
    insider: 'Thursday nights at Unplugged at the Grove, under the pecans, a cold beer sweating on the table. That was summer.',
  },
  {
    id: 'magnolia-cafe-lake-austin',
    name: 'Magnolia Cafe (Lake Austin Blvd)',
    category: 'Restaurant',
    opened: 'c. 1979',
    address: '2304 Lake Austin Blvd',
    coords: [-97.7716, 30.2781],
    story:
      'The original 24-hour Magnolia, out on Lake Austin Boulevard, where Tarrytown, UT and the after-bar crowd all ended up over gingerbread pancakes and Mag Mud queso. The South Congress Magnolia carried on after the Lake Austin one went dark.',
    nowThere: 'The Lake Austin Blvd location is closed; Magnolia lives on at South Congress.',
    insider: 'Mag Mud at 3 a.m. and a pancake the size of a hubcap. You were never too drunk or too broke for Magnolia.',
    verify: 'Closing year (believed around 2020) and opening year; confirm before stating.',
  },
  {
    id: 'lucy-in-disguise',
    name: 'Lucy in Disguise with Diamonds',
    category: 'Shops & Hangouts',
    emoji: '🎭',
    address: '1506 S Congress Ave',
    coords: [-97.7503, 30.2487],
    story:
      'The South Congress costume and vintage shop crammed floor to ceiling with wigs, sequins and rental costumes, back when SoCo was more thrift-store than boutique. Every Halloween, Austin lined up here.',
    nowThere: 'South Congress storefront.',
    insider: 'If your Halloween costume was any good, it probably came from Lucy\'s, and so did half the costumes at Eeyore\'s Birthday.',
    verify: 'Opening and closing years, and whether it closed or relocated.',
  },
  {
    id: 'waterloo-records',
    name: 'Waterloo Records',
    category: 'Shops & Hangouts',
    emoji: '💿',
    opened: '1982',
    status: 'open',
    address: '600 N Lamar Blvd',
    coords: [-97.7541, 30.2721],
    story:
      "Austin's great independent record store, famous for in-store shows (especially during South by Southwest) and staff picks you can trust. It's survived Tower, Napster and streaming. A living landmark, not a ghost.",
    nowThere: 'Still open at 6th and Lamar. Go buy a record.',
    insider: 'The free in-store sets during South by Southwest beat half the official showcases, and the parking lot is a rite of passage.',
    verify: 'Founding year (1982) is from memory; confirm.',
  },
  // ---- More signs at Sign Bar (from coverage of the bar's sign list) ----
  {
    id: 'omelettry',
    name: 'The Omelettry',
    category: 'Restaurant',
    signBar: 'unspecified',
    address: '4811 Burnet Rd',
    coords: [-97.7392, 30.3196],
    story: 'A beloved Burnet Road breakfast spot, all gingerbread pancakes and bottomless coffee, that shared roots with the original Magnolia Cafe. Its sign is at Sign Bar.',
    nowThere: 'Burnet Road.',
    insider: 'Gingerbread pancakes on a Saturday, with a wait that was absolutely worth it.',
    verify: 'Address (geocoder confidence low), the Magnolia connection, and closing year.',
  },
  {
    id: 'mrs-johnsons-bakery',
    name: "Mrs. Johnson's Bakery",
    category: 'Restaurant',
    emoji: '🍩',
    signBar: 'unspecified',
    address: '4909 Airport Blvd',
    coords: [-97.7151, 30.3101],
    story: 'An old-school Airport Boulevard donut shop known for hot, fresh donuts in the middle of the night. Its sign is at Sign Bar.',
    nowThere: 'Airport Boulevard.',
    insider: 'Hot donuts at 2 a.m. from a walk-up window. Austin\'s best-kept late-night secret.',
    verify: 'Address, hours legend, and closing year.',
  },
  {
    id: 'cuvee-coffee',
    name: 'Cuvee Coffee Bar',
    category: 'Café',
    signBar: 'unspecified',
    address: '2000 E 6th St',
    coords: [-97.7211, 30.2615],
    story: 'The East Sixth coffee bar from Austin-area roaster Cuvee, which helped put Austin on the specialty-coffee map. Its sign is at Sign Bar.',
    nowThere: 'East Sixth Street.',
    insider: 'Nitro cold brew before it was everywhere, on an East Side patio.',
    verify: 'Address and closing year; the roaster itself may still operate.',
  },
  {
    id: 'midnight-cowboy',
    name: 'Midnight Cowboy',
    category: 'Bar',
    status: 'unverified',
    signBar: 'unspecified',
    address: '313 E 6th St',
    coords: [-97.74, 30.267],
    story: 'A reservations-only cocktail lounge on Dirty Sixth, hidden behind the door of a former massage parlor. Its sign is at Sign Bar.',
    nowThere: 'Status unverified: check whether it is still open.',
    insider: 'Ring the buzzer marked "Harry Craddock" and pretend you did not just walk past three shot bars.',
    verify: 'Is it still open? Also confirm the buzzer detail.',
  },
  {
    id: 'gibson-street-bar',
    name: 'Gibson Street Bar',
    category: 'Bar',
    signBar: 'unspecified',
    address: '1109 S Lamar Blvd',
    coords: [-97.7618, 30.255],
    story: 'A laid-back South Lamar neighborhood bar. Its sign is at Sign Bar.',
    nowThere: 'South Lamar.',
    insider: 'The South Lamar bar where you actually knew the bartender.',
    verify: 'Address and closing year.',
  },
  {
    id: 'club-de-ville',
    name: 'Club De Ville',
    category: 'Music Venue',
    signBar: 'unspecified',
    address: '900 Red River St',
    coords: [-97.7364, 30.2697],
    story: 'A Red River lounge with a limestone-cliff backyard stage, a cornerstone of the Red River music district. Its sign is at Sign Bar.',
    nowThere: 'Red River Street.',
    insider: 'Shows in the backyard against the limestone cliff, the prettiest stage on Red River.',
    verify: 'Closing year.',
  },
  // ---- Signs now at Sign Bar (addresses geocoded via Mapbox; dates hedged) ----
  {
    id: 'marias-taco-xpress',
    name: "Maria's Taco Xpress",
    category: 'Restaurant',
    opened: 'c. 1997',
    closedYear: 2020,
    signBar: 'original',
    address: '2529 S Lamar Blvd',
    coords: [-97.7782, 30.2458],
    story:
      "Maria Corbalan's South Lamar taco shack, as Austin as it gets, with Sunday gospel-and-tacos gatherings and a giant statue of Maria on the roof. It closed around 2020.",
    nowThere: 'South Lamar redevelopment. The legless dark-haired Maria statue now greets you at the Sign Bar gate.',
    insider: "If you know where Maria's statue went, you're a real one. She's at Sign Bar's front gate.",
    verify: 'Opening year approximate (about 1997).',
  },
  {
    id: 'frisco-shop',
    name: 'The Frisco Shop',
    category: 'Restaurant',
    closedYear: 2018,
    signBar: 'original',
    address: '6801 Burnet Rd',
    coords: [-97.7375, 30.3435],
    story:
      'An old-school Burnet Road diner where the regulars knew the waitresses by name and the pie was the point. It closed in 2018.',
    nowThere: 'Burnet Road redevelopment. Its sign now hangs at Sign Bar.',
    insider: 'Coffee refills, chicken-fried steak and the same booth every Sunday: Burnet Road church.',
    verify: 'Opening year and whether 6801 Burnet was its last address.',
  },
  {
    id: 'spider-house',
    name: 'Spider House',
    category: 'Café',
    status: 'unverified',
    signBar: 'original',
    address: '2908 Fruth St',
    coords: [-97.7418, 30.2956],
    story:
      'A rambling campus-area coffeehouse and bar on Fruth Street with a junk-art patio. A Spider House sign hangs at Sign Bar.',
    nowThere: 'Status unverified: check whether the original is still open before calling it closed.',
    insider: 'Patio full of thrift-store chandeliers and grad students pretending to write their theses.',
    verify: 'Is the original Spider House still open? Confirm before calling it a closure.',
  },
  {
    id: 'buffalo-billiards',
    name: 'Buffalo Billiards',
    category: 'Bar',
    signBar: 'original',
    address: '201 E 6th St',
    coords: [-97.7413, 30.2674],
    story: 'A big Sixth Street pool hall, as much a hangout as a bar. Its sign now hangs at Sign Bar.',
    nowThere: 'Sixth Street storefront.',
    insider: 'Where you went on Sixth Street when you wanted to actually play pool.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'vino-vino',
    name: 'Vino Vino',
    category: 'Bar',
    signBar: 'original',
    address: '4119 Guadalupe St',
    coords: [-97.7352, 30.3069],
    story: 'A cozy Hyde Park wine bar, the grown-up neighborhood hangout north of campus. Its sign is at Sign Bar.',
    nowThere: 'Hyde Park storefront.',
    insider: 'Hyde Park date night, before every neighborhood had a wine bar.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'italic',
    name: 'Italic',
    category: 'Restaurant',
    signBar: 'original',
    address: '123 W 6th St',
    coords: [-97.744, 30.2683],
    story: 'A short-lived downtown Italian spot. Its sign made the cut at Sign Bar.',
    nowThere: 'Downtown storefront.',
    insider: 'Blink and you missed it, but the sign outlived the pasta.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'lavaca-street-bar',
    name: 'Lavaca Street Bar',
    category: 'Bar',
    signBar: 'original',
    address: '405 Lavaca St',
    coords: [-97.7456, 30.2671],
    story: 'A downtown sports-and-beer bar known for its gnome mascot. The gnome lives on at Sign Bar.',
    nowThere: 'Downtown Lavaca Street.',
    insider: 'Say hi to the gnome.',
    verify: 'Address and closing year.',
  },
  {
    id: 'night-hawk',
    name: 'Night Hawk',
    category: 'Restaurant',
    opened: '1932',
    signBar: 'original',
    address: 'South Congress at Riverside (original)',
    coords: [-97.7471, 30.2579],
    story:
      "Harry Akin's classic Austin diner chain, famous for steaks and for being an early integrated restaurant in town. The first location was on South Congress near the river.",
    nowThere: 'Lakeside South Congress development. A Night Hawk sign hangs at Sign Bar.',
    insider: 'Ask your grandparents about the Top Chop\'t steak.',
    verify: 'Exact original address and when the last location closed.',
  },
  {
    id: 'nutty-brown',
    name: 'Nutty Brown Cafe',
    category: 'Music Venue',
    signBar: 'original',
    address: '12225 W Hwy 290 (Dripping Springs area)',
    coords: [-97.9725, 30.2085],
    story: 'A big outdoor music venue and restaurant out on 290 toward Dripping Springs. Its sign is at Sign Bar.',
    nowThere: 'Hill Country highway development.',
    insider: 'Lawn chairs, cold beer and Texas country under the stars, way out past the Y.',
    verify: 'Address (geocode medium confidence), opening and closing years.',
  },
  {
    id: 'catfish-parlor',
    name: 'Catfish Parlor',
    category: 'Restaurant',
    signBar: 'original',
    address: '4705 E Ben White Blvd',
    coords: [-97.7314, 30.2138],
    story: 'An all-you-can-eat fried catfish family spot. Its sign now hangs at Sign Bar.',
    nowThere: 'Ben White frontage-road commercial space.',
    insider: 'Hushpuppies until you physically could not.',
    verify: 'Which location (there was more than one), and closing year.',
  },
  {
    id: 'dart-bowl',
    name: 'Dart Bowl',
    category: 'Shops & Hangouts',
    emoji: '🎳',
    signBar: 'original',
    address: '5700 Grover Ave',
    coords: [-97.7311, 30.3287],
    story: 'A classic Brentwood bowling alley with a cult-favorite café. Its sign is at Sign Bar.',
    nowThere: 'Brentwood redevelopment.',
    insider: 'The enchiladas at the bowling alley were the real reason you went.',
    verify: 'Opening and closing years.',
  },
  {
    id: 'lucky-lounge',
    name: 'Lucky Lounge',
    category: 'Bar',
    signBar: 'original',
    address: '209 W 5th St',
    coords: [-97.7454, 30.2674],
    story: 'A downtown lounge on West Fifth with a retro vibe and live music. Its sign is at Sign Bar.',
    nowThere: 'Downtown West Fifth.',
    insider: 'Cocktails and a band on a Monday, back when downtown felt like a small town.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'cafe-josie',
    name: 'Cafe Josie',
    category: 'Restaurant',
    signBar: 'original',
    address: '1200 W 6th St',
    coords: [-97.7573, 30.273],
    story: 'A Clarksville neighborhood restaurant with a Caribbean-leaning menu. Its sign is at Sign Bar.',
    nowThere: 'West Sixth / Clarksville.',
    insider: 'The anniversary-dinner spot for half of Clarksville.',
    verify: 'Address, cuisine description, opening and closing years.',
  },
  {
    id: 'winebelly',
    name: 'Winebelly',
    category: 'Bar',
    signBar: 'original',
    address: '519 W Oltorf St',
    coords: [-97.7589, 30.2414],
    story: 'A South Austin wine bar on Oltorf. Its sign now hangs at Sign Bar.',
    nowThere: 'Oltorf storefront.',
    insider: 'Small plates and a patio, the South Austin answer to downtown wine bars.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'docs-motorworks',
    name: "Doc's Motorworks",
    category: 'Bar',
    signBar: 'original',
    address: '1123 S Congress Ave',
    coords: [-97.7483, 30.2524],
    story: 'A South Congress bar in an old service-station building. Its neon now glows over the indoor bar at Sign Bar.',
    nowThere: 'South Congress.',
    insider: 'Patio beers in a former garage on SoCo, before SoCo was SoCo.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'dallas-nightclub',
    name: 'Dallas Nightclub',
    category: 'Music Venue',
    signBar: 'reproduction',
    address: '7113 Burnet Rd',
    coords: [-97.7351, 30.3474],
    story: 'A Burnet Road honky-tonk dance hall. A reproduction of its neon hangs over the indoor bar at Sign Bar.',
    nowThere: 'Burnet Road.',
    insider: 'Two-stepping on Burnet Road, no irony required.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'dry-creek-cafe',
    name: 'Dry Creek Cafe',
    category: 'Bar',
    signBar: 'reproduction',
    address: '4812 Mount Bonnell Rd',
    coords: [-97.7768, 30.3331],
    story:
      'A tiny beer joint up on Mount Bonnell Road, famous for a gruff owner and a rooftop deck facing Lake Austin. A reproduction of its sign is at Sign Bar.',
    nowThere: 'Mount Bonnell Road.',
    insider: 'Get your own beer from the cooler, and do not sass the proprietor.',
    verify: 'Address, closing year and the owner story.',
  },
  {
    id: 'katzs-deli',
    name: "Katz's Deli",
    category: 'Restaurant',
    opened: 'c. 1980',
    closedYear: 2010,
    signBar: 'reproduction',
    address: '618 W 6th St',
    coords: [-97.7493, 30.2701],
    story:
      'The 24-hour West Sixth deli ("Katz never closes") that fed late-night Austin for about 30 years, until its closing was announced in late 2010.',
    nowThere: 'West Sixth. A reproduction of its sign hangs at Sign Bar.',
    insider: '"Katz never closes." Until it did.',
    verify: 'Final closing date (announced late 2010).',
  },
  {
    id: 'kenichi',
    name: 'Kenichi',
    category: 'Restaurant',
    signBar: 'reproduction',
    address: '419 Colorado St',
    coords: [-97.7443, 30.2673],
    story: 'A sleek downtown Asian-fusion and sushi spot in the Warehouse District. A reproduction of its sign is at Sign Bar.',
    nowThere: 'Warehouse District.',
    insider: 'The see-and-be-seen sushi spot of 2000s downtown.',
    verify: 'Address, opening and closing years.',
  },
  {
    id: 'naus-enfield-drug',
    name: "Nau's Enfield Drug",
    category: 'Shops & Hangouts',
    emoji: '💊',
    status: 'open',
    signBar: 'reproduction',
    address: '1115 W Lynn St',
    coords: [-97.759, 30.2799],
    story: 'An old-fashioned neighborhood drugstore with a soda fountain and lunch counter. Still open, which makes it a landmark, not a relic.',
    nowThere: 'Still open on West Lynn. A reproduction of its sign hangs at Sign Bar.',
    insider: 'A grilled cheese and a malt at the counter, same as it ever was.',
    verify: 'Address and founding year.',
  },
]
