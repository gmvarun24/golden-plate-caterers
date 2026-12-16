/**
 * The first real Suvarna Plate menus, transcribed from the two printed menus received in
 * December 2026 (a two-day wedding menu dated 07–08 Dec, and the master veg dish list).
 * Spellings are corrected (Gova Milk Shake → Guava Milkshake, Arabara Kabab → Hara Bhara Kabab).
 *
 * Loaded by `npm run seed`, `npm run import:menus` and, on deploy, the `import_real_menus` migration.
 * Create-only: nothing that already exists in the CMS is changed.
 *
 * No imports, so the importer can run from a migration, a script or a test.
 */

export type MenuDish = {
  name: string
  description: string
  cuisine: MenuCuisineSlug
  spice?: 0 | 1 | 2 | 3
  /** Alt text of an existing photo in the media library to use for this dish, when there is one. */
  photo?: string
}

export const MENU_CUISINES = [
  { slug: 'south-indian', name: 'South Indian' },
  { slug: 'udupi', name: 'Udupi' },
  { slug: 'north-indian', name: 'North Indian' },
  { slug: 'continental', name: 'Continental' },
  { slug: 'karnataka', name: 'Karnataka' },
  { slug: 'bengali', name: 'Bengali' },
  { slug: 'indo-chinese', name: 'Indo-Chinese' },
  { slug: 'chaat', name: 'Chaat & Street Food' },
] as const
export type MenuCuisineSlug = (typeof MENU_CUISINES)[number]['slug']

/** Occasions the new menus are offered for. Created only if missing (same text as the seed). */
export const MENU_EVENT_TYPES = [
  {
    slug: 'wedding',
    name: 'Wedding',
    tagline: 'Muhurtham meals worthy of the day',
    description:
      'Grand wedding feasts for 200 to 1,500 guests: South Indian sadyas, North Indian spreads and everything in between, with seamless service.',
  },
  {
    slug: 'wedding-reception',
    name: 'Wedding Reception',
    tagline: 'An evening your guests will talk about',
    description:
      'Reception dinners with live counters, chaats and elegant buffets — wedding reception catering done right.',
  },
  {
    slug: 'engagement',
    name: 'Engagement',
    tagline: 'The first celebration of many',
    description: 'Intimate to grand engagement menus, from nischitartham lunches to evening ring ceremonies.',
  },
  {
    slug: 'house-warming',
    name: 'House Warming (Gruhapravesha)',
    tagline: 'Bless the new home with a sattvik feast',
    description:
      'Early-morning pooja breakfasts and traditional banana-leaf lunches for your Gruhapravesha — pure veg, on time, and served with care.',
  },
] as const
export type MenuEventSlug = (typeof MENU_EVENT_TYPES)[number]['slug']

// Photos already in the media library (by alt text). Missing ones are simply skipped.
const P = {
  sweets: 'Festive tray of traditional sweets',
  jamun: 'Gulab jamun',
  rasgulla: 'Saffron rasgulla on a clay plate',
  halwa: 'Halwa served at a buffet',
  chaat: 'Pani puri chaat with colourful garnishes',
  biryani: 'Biryani served with sides',
  dosa: 'Crisp dosa with coconut chutney',
  coffee: 'South Indian filter coffee in steel tumblers',
  coolers: 'Lemon and mint coolers',
  tikka: 'Grilled tikka platter with chutney',
  naan: 'North Indian meal with naan, curry and rice',
  leaf: 'South Indian festive meal served on a banana leaf',
  curries: 'Spread of Indian curries and grills',
  thali: 'Vegetarian thali with rice, curries and flatbread',
  idli: 'Idli with sambar and chutney on a banana leaf',
  jalebi: 'Jalebi with pistachio',
  ladoo: 'Ladoos with saffron and nuts',
} as const

const d = (
  name: string,
  description: string,
  cuisine: MenuCuisineSlug,
  photo?: string,
  spice: 0 | 1 | 2 | 3 = 1,
): MenuDish => ({ name, description, cuisine, photo, spice })

/** Every dish on both menus. All vegetarian. */
export const MENU_DISHES: MenuDish[] = [
  // ── Evening chaats & fun counters (07 Dec) ──────────────────────────
  d(
    'Bangarapete Pani Puri',
    'The famous spicy, tangy pani puri from Bangarapete, made to order.',
    'chaat',
    P.chaat,
    2,
  ),
  d('Masala Puri', 'Crushed puris in hot peas masala with onion, sev and coriander.', 'chaat', P.chaat, 2),
  d('Ghee Bhel Puri', 'Bengaluru-style bhel puri finished with a spoon of ghee.', 'chaat', P.chaat),
  d('Cut Fruits', 'Fresh seasonal fruit, cut on the spot.', 'continental', undefined, 0),
  d('Veg Noodles', 'Wok-tossed noodles with crunchy vegetables.', 'indo-chinese'),
  d('Popcorn', 'Freshly popped butter popcorn.', 'continental', undefined, 0),
  d('Bombay Mithai', 'Old-fashioned cotton candy, spun fresh for the kids.', 'continental', undefined, 0),
  d('Italian Pasta', 'Penne in a creamy herb and tomato sauce.', 'continental', undefined, 0),

  // ── Welcome drinks & starters ─────────────────────────────────────
  d('Guava Milkshake', 'Chilled pink-guava milkshake.', 'continental', P.coolers, 0),
  d('Lychee Punch', 'Sparkling lychee cooler with mint.', 'continental', P.coolers, 0),
  d('Hara Bhara Kabab', 'Spinach, pea and potato patties, pan-crisped.', 'north-indian', P.tikka),
  d(
    'Baby Corn Lollipop',
    'Crisp baby corn on a stick, tossed in Indo-Chinese spices.',
    'indo-chinese',
    undefined,
    2,
  ),
  d('Veg Manchow Soup', 'Hot and spicy soup topped with crispy noodles.', 'indo-chinese', undefined, 2),
  d('Paneer Tikka', 'Char-grilled paneer and peppers in tandoori masala.', 'north-indian', P.tikka),

  // ── Counters ──────────────────────────────────────────────────────
  d('Ice Cream', 'Scoops of vanilla and seasonal flavours.', 'continental', undefined, 0),
  d('Beeda', 'Sweet paan, folded fresh.', 'south-indian', undefined, 0),
  d('Tambula', 'Betel leaves, areca nut and fruit, offered the traditional way.', 'karnataka', undefined, 0),
  d('Water Bottles', 'Packaged drinking water.', 'continental', undefined, 0),

  // ── Dinner (07 Dec) ───────────────────────────────────────────────
  d('Angoor Rasgulla', 'Bite-sized rasgullas in light sugar syrup.', 'bengali', P.rasgulla, 0),
  d('Ragi Halbai', 'Soft Karnataka sweet of finger millet, jaggery and coconut.', 'karnataka', P.sweets, 0),
  d('Kaju Badam Roll', 'Rolled cashew and almond barfi.', 'north-indian', P.sweets, 0),
  d('Pineapple Jalebi', 'Crisp jalebi with a pineapple twist.', 'north-indian', P.jalebi, 0),
  d('Parotta', 'Flaky layered parotta.', 'south-indian', P.naan, 0),
  d('Veg Kolhapuri', 'Mixed vegetables in a fiery Kolhapuri masala.', 'north-indian', P.curries, 3),
  d('Akki Rotti', 'Karnataka rice-flour rotti with onion, dill and coconut.', 'karnataka'),
  d('Ragi Rotti', 'Finger-millet rotti with onion and green chilli.', 'karnataka'),
  d('Red Chutney', 'Spicy red chilli and garlic chutney.', 'karnataka', undefined, 3),
  d('Mulbagal Dosa', 'Soft, ghee-roasted dosa in the Mulbagal style.', 'karnataka', P.dosa),
  d('Coconut Chutney', 'Fresh coconut chutney with a curry-leaf tempering.', 'south-indian', P.dosa, 0),
  d(
    'Veg Pot Biryani',
    'Vegetable biryani slow-cooked and served from the pot.',
    'south-indian',
    P.biryani,
    2,
  ),
  d('Mosaru Bajji', 'Karnataka-style curd salad with cucumber and tempering.', 'karnataka', undefined, 0),
  d('White Rice', 'Steamed sona masuri rice.', 'south-indian', undefined, 0),
  d('Rasam', 'Peppery tomato rasam.', 'south-indian', undefined, 2),
  d('Curd', 'Fresh set curd.', 'south-indian', undefined, 0),

  // ── Morning breakfast (08 Dec) ────────────────────────────────────
  d('Pineapple Kesari Bath', 'Semolina kesari with pineapple, ghee and cashews.', 'karnataka', P.halwa, 0),
  d('Khara Pongal', 'Rice and moong dal pongal with pepper, cumin and ghee.', 'south-indian'),
  d('Mallige Idli', 'Jasmine-soft idlis.', 'karnataka', P.idli, 0),
  d('Medu Vada', 'Crisp urad dal vada.', 'south-indian', P.dosa),
  d('Sambar & Chutney', 'Hot sambar with coconut chutney.', 'south-indian', P.idli),
  d('Coffee / Tea', 'Filter coffee or masala tea.', 'south-indian', P.coffee, 0),

  // ── Banana-leaf lunch (08 Dec) ────────────────────────────────────
  d('Pineapple Payasa', 'Pineapple payasa with milk and cardamom.', 'karnataka', P.halwa, 0),
  d('Sihi Kadubu', 'Steamed dumplings with a coconut-jaggery filling.', 'karnataka', P.sweets, 0),
  d('Pudi Pheni', 'Crisp pheni served with sweetened milk.', 'karnataka', P.sweets, 0),
  d('Boondi', 'Sweet boondi.', 'south-indian', P.sweets, 0),
  d('Badami Milk', 'Warm almond milk with saffron.', 'karnataka', undefined, 0),
  d('Ras Madhuri', 'Chenna dumplings in thickened saffron milk.', 'bengali', P.rasgulla, 0),
  d('Salt & Pickle', 'Salt and homemade pickle, served first on the leaf.', 'karnataka'),
  d('Corn Kosambari', 'Sweet corn and moong dal salad with coconut and lime.', 'karnataka', undefined, 0),
  d('Mixed Kalu Palya', 'Sprouted legumes stir-fried with coconut.', 'karnataka'),
  d('Suvarna Gadde Chops', 'Crisp yam (suvarna gadde) chops.', 'karnataka'),
  d('Puri with Hitikida Avarebele Kurma', 'Puris with a kurma of peeled field beans.', 'karnataka', P.thali),
  d('Dry Fruit Ghee Rice', 'Ghee rice with cashews, raisins and almonds.', 'south-indian', P.biryani, 0),
  d('Plain Kurma', 'Mild vegetable kurma.', 'south-indian', P.curries),
  d('Veg Cutlet', 'Crumbed vegetable cutlet.', 'continental'),
  d('Tomato Sauce', 'Served with the cutlets.', 'continental', undefined, 0),
  d('Akki Happala', 'Crisp rice papad.', 'karnataka', undefined, 0),
  d('White Rice & Nuggekai Sambar', 'Steamed rice with drumstick sambar.', 'karnataka', P.leaf),
  d('Rasam & Mosaru', 'Rasam, then curd to close the meal.', 'karnataka', P.leaf),
  d('Beeda & Banana', 'Paan and a ripe banana to finish.', 'karnataka', undefined, 0),
  d('Orange Ice Cream', 'Orange fruit ice cream.', 'continental', undefined, 0),

  // ── Master list: Bengali sweets ───────────────────────────────────
  d('Rasmalai', 'Soft chenna discs in saffron-cardamom milk.', 'bengali', P.rasgulla, 0),
  d('Angoor Rasmalai', 'Bite-sized rasmalai.', 'bengali', P.rasgulla, 0),
  d('Malai Sandwich', 'Chenna sandwiches filled with sweet malai.', 'bengali', P.sweets, 0),
  d('Champakali', 'Flower-shaped chenna sweet.', 'bengali', P.sweets, 0),
  d('Chamcham', 'Oval chenna sweet rolled in coconut.', 'bengali', P.sweets, 0),
  d('Honey Dew', 'Honey-soaked chenna sweet.', 'bengali', P.sweets, 0),
  d('Bengali Apple', 'Apple-shaped chenna sweet.', 'bengali', P.sweets, 0),
  d('Jamun Basundi', 'Gulab jamun in rich basundi.', 'north-indian', P.jamun, 0),
  d('Jalebi & Basundi', 'Hot jalebi with chilled basundi.', 'north-indian', P.sweets, 0),
  d('Malai Basundi', 'Slow-reduced sweet milk with nuts.', 'north-indian', P.halwa, 0),
  d('Rasgulla', 'Spongy chenna balls in syrup.', 'bengali', P.rasgulla, 0),
  d('Sweet Boondi', 'Sweet boondi pearls.', 'south-indian', P.sweets, 0),

  // ── Payasa ────────────────────────────────────────────────────────
  d('Vermicelli Payasa', 'Shavige payasa with milk and cardamom.', 'karnataka', P.halwa, 0),
  d('Sago Payasa', 'Sabbakki payasa with milk and jaggery.', 'karnataka', P.halwa, 0),
  d('Rice Payasa', 'Akki payasa slow-cooked in milk.', 'karnataka', P.halwa, 0),
  d('Bengal Gram Payasa', 'Kadalebele payasa with jaggery and coconut milk.', 'karnataka', P.halwa, 0),
  d('Moong Dal Payasa', 'Hesarubele payasa with jaggery.', 'karnataka', P.halwa, 0),
  d('Wheat Payasa', 'Godhi payasa with jaggery and coconut.', 'karnataka', P.halwa, 0),

  // ── Rotis ─────────────────────────────────────────────────────────
  d('Rumali Roti', 'Paper-thin handkerchief roti.', 'north-indian', P.naan, 0),
  d('Kulcha', 'Soft leavened kulcha.', 'north-indian', P.naan, 0),
  d('Roti', 'Whole-wheat tawa roti.', 'north-indian', P.naan, 0),
  d('Naan', 'Tandoor-style naan.', 'north-indian', P.naan, 0),
  d('Chole Bhature', 'Puffed bhature with spiced chickpeas.', 'north-indian', P.naan, 2),

  // ── Sweets ────────────────────────────────────────────────────────
  d('Pheni', 'Layered, crisp pheni.', 'karnataka', P.sweets, 0),
  d('Chiroti', 'Flaky Karnataka chiroti with sugar and almond milk.', 'karnataka', P.sweets, 0),
  d('Laddu', 'Boondi laddu.', 'south-indian', P.ladoo, 0),
  d('Chandrahara', 'Layered Karnataka sweet in sweetened milk.', 'karnataka', P.sweets, 0),
  d('Badam Poori', 'Crisp, sugar-glazed badam poori.', 'karnataka', P.sweets, 0),
  d('Badusha', 'Flaky, syrup-glazed badusha.', 'south-indian', P.sweets, 0),
  d('Jahangir', 'Urad dal jahangir in sugar syrup.', 'south-indian', P.sweets, 0),
  d('Jalebi', 'Crisp jalebi in saffron syrup.', 'north-indian', P.jalebi, 0),
  d('Coconut Holige', 'Kayi holige with coconut-jaggery filling.', 'karnataka', P.sweets, 0),
  d('Mangalore Holige', 'Mangalore-style holige.', 'karnataka', P.sweets, 0),
  d('Dal Holige', 'Bele holige (obbattu) with chana dal and jaggery.', 'karnataka', P.sweets, 0),
  d('Dry Jamun', 'Dry gulab jamun rolled in sugar.', 'north-indian', P.jamun, 0),
  d('Jeera Jamun', 'Small, cumin-shaped jamuns.', 'north-indian', P.jamun, 0),
  d('Cashew Barfi', 'Kaju barfi.', 'north-indian', P.sweets, 0),
  d('Badam Barfi', 'Almond barfi.', 'north-indian', P.sweets, 0),
  d('Badam Cake', 'Karnataka badam cake (badam burfi), ghee-rich.', 'karnataka', P.sweets, 0),
  d('Badam Pista Roll', 'Almond and pistachio roll.', 'north-indian', P.sweets, 0),
  d('Special Mysore Pak', 'Soft, ghee-rich Mysore pak.', 'karnataka', P.sweets, 0),
  d('Kashi Halwa', 'Ash-gourd halwa with ghee.', 'karnataka', P.halwa, 0),
  d('Carrot Halwa', 'Slow-cooked gajar halwa.', 'north-indian', P.halwa, 0),
  d('Damrote', 'Rich halwa of semolina, khoa and nuts.', 'north-indian', P.halwa, 0),
  d('Green Halwa', 'Festive green halwa.', 'north-indian', P.halwa, 0),
  d('Badam Halwa', 'Almond halwa with saffron.', 'karnataka', P.halwa, 0),
  d('Mango Halwa', 'Mango halwa.', 'north-indian', P.halwa, 0),
  d('Chocolate Barfi', 'Chocolate-layered barfi.', 'north-indian', P.sweets, 0),
  d('Coconut Barfi', 'Coconut barfi.', 'south-indian', P.sweets, 0),

  // ── Manchurian & Indo-Chinese ─────────────────────────────────────
  d('Gobi Manchurian', 'Crisp cauliflower in Manchurian sauce.', 'indo-chinese', undefined, 2),
  d('Baby Corn Manchurian', 'Baby corn in Manchurian sauce.', 'indo-chinese', undefined, 2),
  d('Mushroom Manchurian', 'Mushrooms in Manchurian sauce.', 'indo-chinese', undefined, 2),
  d('Chilli Paneer', 'Paneer tossed with peppers, chilli and soy.', 'indo-chinese', undefined, 2),
  d('Chilli Mushroom', 'Mushrooms tossed with peppers and chilli.', 'indo-chinese', undefined, 2),
  d('Veg Manchurian', 'Vegetable balls in Manchurian sauce.', 'indo-chinese', undefined, 2),
  d('Paneer Manchurian', 'Paneer in Manchurian sauce.', 'indo-chinese', undefined, 2),

  // ── Chaats ────────────────────────────────────────────────────────
  d('Pani Puri', 'Crisp puris with spiced water.', 'chaat', P.chaat, 2),
  d('Bhel Puri', 'Puffed rice with chutneys and sev.', 'chaat', P.chaat),
  d('Dahi Puri', 'Puris filled with curd and chutneys.', 'chaat', P.chaat),
  d('Sev Puri', 'Flat puris with potato, chutneys and sev.', 'chaat', P.chaat),
  d('Aloo Puri', 'Puris with spiced potato.', 'chaat', P.chaat),
  d('Pav Bhaji', 'Buttery bhaji with soft pav.', 'chaat', P.chaat, 2),

  // ── Rice & bath items ─────────────────────────────────────────────
  d('Veg Fried Rice', 'Wok-fried rice with vegetables.', 'indo-chinese', P.biryani),
  d('Paneer Pulao', 'Pulao with paneer cubes.', 'north-indian', P.biryani),
  d('Mushroom Fried Rice', 'Fried rice with mushrooms.', 'indo-chinese', P.biryani),
  d('Mushroom Biryani', 'Mushroom dum biryani.', 'south-indian', P.biryani, 2),
  d('Chinese Noodles', 'Hakka-style noodles.', 'indo-chinese'),
  d('Jeera Rice', 'Cumin-tempered basmati.', 'north-indian', P.biryani, 0),
  d('Peas Pulao', 'Green-pea pulao.', 'north-indian', P.biryani, 0),
  d('Ghee Rice', 'Fragrant ghee rice.', 'south-indian', P.biryani, 0),
  d('Veg Pulao', 'Vegetable pulao.', 'north-indian', P.biryani),
  d('Bread Pulao', 'Bengaluru bakery-style bread pulao.', 'karnataka'),
  d('Menthya Bath', 'Fenugreek rice, Karnataka style.', 'karnataka'),
  d('Veg Dum Biryani', 'Vegetable dum biryani.', 'south-indian', P.biryani, 2),
  d('Kadai Biryani', 'Biryani finished in a kadai with kadai masala.', 'north-indian', P.biryani, 2),
  d('Navratan Pulao', 'Nine-jewel pulao with fruit and nuts.', 'north-indian', P.biryani, 0),
  d('Bisi Bele Bath', 'Rice, lentils and vegetables in bisi bele masala.', 'karnataka', P.leaf, 2),
  d('Vangi Bath', 'Brinjal rice with vangi bath masala.', 'karnataka'),
  d('Lemon Rice', 'Tangy lemon rice with peanuts.', 'south-indian'),
  d('Puliyogare', 'Tamarind rice, temple style.', 'karnataka', undefined, 2),
  d('Pudina Rice', 'Mint rice.', 'south-indian'),
  d('Coconut Rice', 'Coconut rice with a light tempering.', 'south-indian', undefined, 0),
  d('Shavige Bath', 'Savoury vermicelli upma.', 'karnataka'),
  d('Veg Biryani', 'Vegetable biryani.', 'south-indian', P.biryani, 2),
  d('Paneer Fried Rice', 'Fried rice with paneer.', 'indo-chinese', P.biryani),
]

/** A section: `picks` are pre-selected (in order); `options` are swaps the customer may choose. */
export type MenuSection = {
  title: string
  description?: string
  picks: string[]
  options?: string[]
  min?: number
  max?: number
}

export type MenuPackage = {
  slug: string
  title: string
  eventTypes: MenuEventSlug[]
  cuisines: MenuCuisineSlug[]
  shortDescription: string
  description: string[]
  minGuests: number
  maxGuests: number
  /** [minGuests, maxGuests, starting price per plate]. Estimates: confirm with the kitchen. */
  tiers: [number, number, number][]
  gallery: string[]
  featured?: boolean
  /** Higher shows first when menus are sorted by popularity. */
  popularity: number
  sections: MenuSection[]
}

const BENGALI = [
  'Rasmalai',
  'Angoor Rasmalai',
  'Malai Sandwich',
  'Champakali',
  'Chamcham',
  'Honey Dew',
  'Bengali Apple',
  'Jamun Basundi',
  'Jalebi & Basundi',
  'Malai Basundi',
  'Rasgulla',
  'Sweet Boondi',
]
const PAYASA = [
  'Vermicelli Payasa',
  'Sago Payasa',
  'Rice Payasa',
  'Bengal Gram Payasa',
  'Moong Dal Payasa',
  'Wheat Payasa',
]
const ROTIS = ['Rumali Roti', 'Kulcha', 'Roti', 'Naan', 'Chole Bhature']
const SWEETS = [
  'Pheni',
  'Chiroti',
  'Laddu',
  'Chandrahara',
  'Badam Poori',
  'Badusha',
  'Jahangir',
  'Jalebi',
  'Coconut Holige',
  'Mangalore Holige',
  'Dal Holige',
  'Dry Jamun',
  'Jeera Jamun',
  'Cashew Barfi',
  'Badam Barfi',
  'Badam Cake',
  'Badam Pista Roll',
  'Special Mysore Pak',
  'Kashi Halwa',
  'Carrot Halwa',
  'Damrote',
  'Green Halwa',
  'Badam Halwa',
  'Mango Halwa',
  'Chocolate Barfi',
  'Coconut Barfi',
]
const MANCHURIAN = [
  'Gobi Manchurian',
  'Baby Corn Manchurian',
  'Mushroom Manchurian',
  'Chilli Paneer',
  'Chilli Mushroom',
  'Veg Manchurian',
  'Paneer Manchurian',
  'Baby Corn Lollipop',
]
const CHAATS = ['Pani Puri', 'Masala Puri', 'Bhel Puri', 'Dahi Puri', 'Sev Puri', 'Aloo Puri', 'Pav Bhaji']
const BATHS = [
  'Veg Fried Rice',
  'Paneer Pulao',
  'Mushroom Fried Rice',
  'Mushroom Biryani',
  'Chinese Noodles',
  'Jeera Rice',
  'Peas Pulao',
  'Ghee Rice',
  'Veg Pulao',
  'Bread Pulao',
  'Menthya Bath',
  'Veg Dum Biryani',
  'Kadai Biryani',
  'Navratan Pulao',
  'Bisi Bele Bath',
  'Vangi Bath',
  'Lemon Rice',
  'Puliyogare',
  'Pudina Rice',
  'Coconut Rice',
  'Shavige Bath',
  'Veg Biryani',
  'Paneer Fried Rice',
]
const without = (list: string[], picks: string[]) => list.filter((n) => !picks.includes(n))

export const MENU_PACKAGES: MenuPackage[] = [
  {
    slug: 'reception-evening-chaats-and-dinner',
    featured: true,
    popularity: 90,
    title: 'Reception Evening: Chaats & Dinner',
    eventTypes: ['wedding-reception', 'engagement', 'wedding'],
    cuisines: ['karnataka', 'chaat', 'indo-chinese', 'north-indian'],
    shortDescription:
      'Bangarapete pani puri and fun counters as guests arrive, then a Karnataka-meets-North-Indian dinner with Mulbagal dosa and pot biryani.',
    description: [
      'The evening begins with welcome drinks and a lively chaat corner — Bangarapete pani puri, ghee bhel, Bombay mithai for the children — with ice cream, beeda and tambula counters.',
      'Dinner brings four sweets, Manchow soup, paneer tikka, akki and ragi rotti with Mulbagal dosa, veg Kolhapuri, pot biryani and a comforting finish of rasam and curd rice.',
    ],
    minGuests: 100,
    maxGuests: 1500,
    tiers: [
      [100, 299, 750],
      [300, 699, 700],
      [700, 1500, 650],
    ],
    gallery: [
      'Elegant reception buffet with curries in chafing dishes',
      'Pani puri chaat with colourful garnishes',
    ],
    sections: [
      { title: 'Welcome drinks', picks: ['Guava Milkshake', 'Lychee Punch'], options: ['Badami Milk'] },
      {
        title: 'Welcome starters',
        picks: ['Hara Bhara Kabab', 'Baby Corn Lollipop'],
        options: without(MANCHURIAN, ['Baby Corn Lollipop']),
      },
      {
        title: 'Evening chaats & fun counters',
        picks: [
          'Bangarapete Pani Puri',
          'Masala Puri',
          'Ghee Bhel Puri',
          'Cut Fruits',
          'Veg Noodles',
          'Popcorn',
          'Bombay Mithai',
          'Italian Pasta',
        ],
        options: ['Dahi Puri', 'Sev Puri', 'Aloo Puri', 'Pav Bhaji'],
        min: 4,
      },
      { title: 'Counters', picks: ['Water Bottles', 'Beeda', 'Ice Cream', 'Tambula'] },
      {
        title: 'Sweets',
        picks: ['Angoor Rasgulla', 'Ragi Halbai', 'Kaju Badam Roll', 'Pineapple Jalebi'],
        options: [...without(BENGALI, ['Angoor Rasgulla']), ...SWEETS],
        min: 2,
      },
      {
        title: 'Soup & starter',
        picks: ['Veg Manchow Soup', 'Paneer Tikka'],
        options: ['Chilli Paneer', 'Gobi Manchurian'],
      },
      {
        title: 'Rottis, dosa & breads',
        picks: ['Parotta', 'Akki Rotti', 'Ragi Rotti', 'Mulbagal Dosa'],
        options: ROTIS,
        min: 2,
      },
      {
        title: 'Curry & chutneys',
        picks: ['Veg Kolhapuri', 'Red Chutney', 'Coconut Chutney'],
        options: ['Plain Kurma'],
      },
      {
        title: 'Rice',
        picks: ['Veg Pot Biryani', 'White Rice'],
        options: without(BATHS, ['Veg Pot Biryani']),
      },
      { title: 'To finish', picks: ['Mosaru Bajji', 'Rasam', 'Curd'] },
    ],
  },
  {
    slug: 'wedding-morning-breakfast',
    featured: false,
    popularity: 70,
    title: 'Wedding Morning Breakfast',
    eventTypes: ['wedding', 'house-warming', 'engagement'],
    cuisines: ['karnataka', 'south-indian'],
    shortDescription:
      'Pineapple kesari bath, khara pongal, Mallige idli and vada with sambar, chutney and filter coffee — a classic Karnataka muhurtham breakfast.',
    description: [
      'An early-morning breakfast for the muhurtham: pineapple kesari bath, khara pongal, jasmine-soft Mallige idli and crisp vada, with sambar, chutney and hot coffee or tea.',
    ],
    minGuests: 50,
    maxGuests: 1500,
    tiers: [
      [50, 199, 220],
      [200, 599, 190],
      [600, 1500, 170],
    ],
    gallery: ['Crisp dosa with coconut chutney', 'South Indian filter coffee in steel tumblers'],
    sections: [
      {
        title: 'Sweet',
        picks: ['Pineapple Kesari Bath'],
        options: ['Shavige Bath', 'Badam Halwa', 'Kashi Halwa'],
      },
      {
        title: 'Breakfast',
        picks: ['Khara Pongal', 'Mallige Idli', 'Medu Vada'],
        options: ['Mulbagal Dosa', 'Bisi Bele Bath', 'Vangi Bath', 'Puliyogare', 'Lemon Rice', 'Akki Rotti'],
        min: 2,
      },
      { title: 'With it', picks: ['Sambar & Chutney'] },
      { title: 'Beverages', picks: ['Coffee / Tea', 'Water Bottles'] },
    ],
  },
  {
    slug: 'muhurtham-banana-leaf-lunch',
    featured: true,
    popularity: 95,
    title: 'Muhurtham Banana-Leaf Lunch',
    eventTypes: ['wedding', 'house-warming', 'engagement'],
    cuisines: ['karnataka', 'south-indian'],
    shortDescription:
      'A full Karnataka wedding oota on banana leaf: six sweets, kosambari and palya, Suvarna Gadde chops, ghee rice, nuggekai sambar, rasam and mosaru.',
    description: [
      'A traditional wedding lunch served course by course on banana leaf — pineapple payasa, sihi kadubu, pudi pheni and five more sweets and sides to begin.',
      'Then puri with avarebele kurma, dry-fruit ghee rice, white rice with drumstick sambar, rasam and mosaru, finished with beeda, banana, tambula and orange ice cream. Coffee or tea in the evening.',
    ],
    minGuests: 100,
    maxGuests: 1500,
    tiers: [
      [100, 299, 650],
      [300, 699, 600],
      [700, 1500, 560],
    ],
    gallery: [
      'South Indian festive meal served on a banana leaf',
      'Elaborate South Indian feast laid out on a banana leaf',
    ],
    sections: [
      {
        title: 'Sweets',
        picks: ['Pineapple Payasa', 'Sihi Kadubu', 'Pudi Pheni', 'Boondi', 'Badami Milk', 'Ras Madhuri'],
        options: [
          ...PAYASA,
          'Chiroti',
          'Dal Holige',
          'Coconut Holige',
          'Special Mysore Pak',
          'Badam Poori',
          'Chandrahara',
          'Kashi Halwa',
        ],
        min: 3,
      },
      {
        title: 'On the leaf',
        picks: [
          'Salt & Pickle',
          'Corn Kosambari',
          'Mixed Kalu Palya',
          'Suvarna Gadde Chops',
          'Veg Cutlet',
          'Tomato Sauce',
          'Akki Happala',
        ],
      },
      {
        title: 'Mains',
        picks: ['Puri with Hitikida Avarebele Kurma', 'Dry Fruit Ghee Rice', 'Plain Kurma'],
        options: ['Bisi Bele Bath', 'Vangi Bath', 'Puliyogare', 'Menthya Bath', 'Veg Dum Biryani'],
        min: 2,
      },
      { title: 'Rice, saaru & mosaru', picks: ['White Rice & Nuggekai Sambar', 'Rasam & Mosaru'] },
      { title: 'To finish', picks: ['Beeda & Banana', 'Tambula', 'Orange Ice Cream', 'Water Bottles'] },
      { title: 'Evening', picks: ['Coffee / Tea'] },
    ],
  },
  {
    slug: 'grand-veg-feast-build-your-own',
    featured: true,
    popularity: 80,
    title: 'Grand Veg Feast — Build Your Own',
    eventTypes: ['wedding', 'wedding-reception', 'engagement', 'house-warming'],
    cuisines: ['karnataka', 'bengali', 'north-indian', 'indo-chinese', 'chaat'],
    shortDescription:
      'Pick from our full vegetarian list: Bengali sweets, Karnataka sweets and payasa, chaats, Manchurian starters, rotis and 23 rice baths.',
    description: [
      'Our complete vegetarian kitchen, laid out for you to choose from — over a hundred dishes across Bengali and Karnataka sweets, payasa, chaats, Indo-Chinese starters, rotis and rice baths.',
      'Start from our suggestions and swap freely. We confirm the final menu with you on a chat or call.',
    ],
    minGuests: 100,
    maxGuests: 1500,
    tiers: [
      [100, 299, 600],
      [300, 699, 560],
      [700, 1500, 520],
    ],
    gallery: ['Festive tray of traditional sweets', 'Vegetarian thali with rice, curries and flatbread'],
    sections: [
      {
        title: 'Bengali sweets',
        picks: ['Rasmalai'],
        options: without(BENGALI, ['Rasmalai']),
        min: 0,
        max: 2,
      },
      {
        title: 'Sweets',
        picks: ['Special Mysore Pak', 'Jahangir'],
        options: without(SWEETS, ['Special Mysore Pak', 'Jahangir']),
        min: 1,
        max: 3,
      },
      {
        title: 'Payasa',
        picks: ['Vermicelli Payasa'],
        options: without(PAYASA, ['Vermicelli Payasa']),
        min: 1,
        max: 1,
      },
      {
        title: 'Chaats',
        picks: ['Pani Puri', 'Masala Puri'],
        options: without(CHAATS, ['Pani Puri', 'Masala Puri']),
        min: 0,
        max: 3,
      },
      {
        title: 'Manchurian & starters',
        picks: ['Gobi Manchurian', 'Baby Corn Lollipop'],
        options: without(MANCHURIAN, ['Gobi Manchurian', 'Baby Corn Lollipop']),
        min: 1,
        max: 3,
      },
      { title: 'Rotis', picks: ['Rumali Roti'], options: without(ROTIS, ['Rumali Roti']), min: 1, max: 2 },
      {
        title: 'Rice & bath',
        picks: ['Veg Dum Biryani', 'Bisi Bele Bath', 'Ghee Rice'],
        options: without(BATHS, ['Veg Dum Biryani', 'Bisi Bele Bath', 'Ghee Rice']),
        min: 2,
        max: 4,
      },
      { title: 'To finish', picks: ['White Rice', 'Rasam', 'Curd'] },
    ],
  },
]
