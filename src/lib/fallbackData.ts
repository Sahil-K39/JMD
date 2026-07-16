export const FALLBACK_SETTINGS = {
  id: 1,
  name: "Delicious Dining Hub",
  tagline: "Artisanal culinary excellence & fresh seasonal ingredients",
  about:
    "Welcome to Delicious Dining Hub. Founded with a passion for authentic culinary traditions and contemporary gastronomy, we serve handcrafted dishes made from locally sourced farm-fresh ingredients.\n\nOur Executive Chef blends classic European techniques with modern flair, ensuring every dish is a celebration of flavor, texture, and artistry. Whether joining us for an intimate dinner, a family celebration, or ordering delivery to your home, we promise an exceptional dining experience.",
  address: "482 Culinary Ave, Suite 100, Gourmet City, NY 10012",
  phone: "+1 (555) 384-9201",
  email: "hello@deliciousdininghub.com",
  currency: "USD",
  delivery_fee_cents: 399,
  min_order_cents: 1500,
  tax_percent: 8.5,
  accepts_delivery: true,
  accepts_pickup: true,
  accepts_reservations: true,
  hours: {
    Monday: "11:00 AM - 10:00 PM",
    Tuesday: "11:00 AM - 10:00 PM",
    Wednesday: "11:00 AM - 10:00 PM",
    Thursday: "11:00 AM - 10:30 PM",
    Friday: "11:00 AM - 11:30 PM",
    Saturday: "10:00 AM - 11:30 PM",
    Sunday: "10:00 AM - 9:30 PM",
    monday: "11:00 AM - 10:00 PM",
    tuesday: "11:00 AM - 10:00 PM",
    wednesday: "11:00 AM - 10:00 PM",
    thursday: "11:00 AM - 10:30 PM",
    friday: "11:00 AM - 11:30 PM",
    saturday: "10:00 AM - 11:30 PM",
    sunday: "10:00 AM - 9:30 PM",
  },
  updated_at: new Date().toISOString(),
};

export const FALLBACK_CATEGORIES = [
  {
    id: "cat-starters",
    name: "Appetizers & Starters",
    description: "Hand-crafted small plates to start your culinary journey.",
    sort_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cat-mains",
    name: "Chef's Signature Mains",
    description: "Exceptional entrees prepared with prime cuts and fresh produce.",
    sort_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cat-pasta",
    name: "Handmade Pasta & Risotto",
    description: "Made fresh daily using traditional Italian bronze dies.",
    sort_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cat-desserts",
    name: "Artisanal Desserts",
    description: "Decadent sweet endings crafted by our pastry chef.",
    sort_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cat-drinks",
    name: "Beverages & Cocktails",
    description: "Refreshing mocktails, craft sodas, and artisan teas.",
    sort_order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const FALLBACK_MENU_ITEMS = [
  {
    id: "item-arancini",
    category_id: "cat-starters",
    name: "Truffle & Wild Mushroom Arancini",
    description: "Crispy saffron risotto balls stuffed with fontina cheese and black winter truffle, served with garlic aioli.",
    price_cents: 1400,
    image_url: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-calamari",
    category_id: "cat-starters",
    name: "Crispy Calamari with Saffron Aioli",
    description: "Flash-fried Monterey Bay calamari, pickled cherry peppers, fresh herbs, and house-made saffron aioli.",
    price_cents: 1650,
    image_url: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-caprese",
    category_id: "cat-starters",
    name: "Burrata & Heirloom Tomato Caprese",
    description: "Creamy pugliese burrata, organic heirloom tomatoes, aged balsamic reduction, and fresh Genovese basil.",
    price_cents: 1500,
    image_url: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-seabass",
    category_id: "cat-mains",
    name: "Pan-Seared Chilean Sea Bass",
    description: "Miso-glazed sea bass filet served over asparagus puree, baby bok choy, and crispy ginger threads.",
    price_cents: 3600,
    image_url: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-ribeye",
    category_id: "cat-mains",
    name: "Prime Aged Ribeye Steak",
    description: "14oz USDA Prime bone-in ribeye, truffle compound butter, roasted garlic, and rosemary fingerling potatoes.",
    price_cents: 4200,
    image_url: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-chicken",
    category_id: "cat-mains",
    name: "Roasted Organic Herb Chicken Supreme",
    description: "Pan-roasted free-range chicken breast, wild mushroom jus, creamy polenta, and charred broccolini.",
    price_cents: 2800,
    image_url: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 6,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-bolognese",
    category_id: "cat-pasta",
    name: "Handmade Tagliatelle Bolognese",
    description: "Slow-simmered beef & veal ragu, fresh egg ribbons, 24-month Parmigiano-Reggiano, and extra virgin olive oil.",
    price_cents: 2400,
    image_url: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 7,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-risotto",
    category_id: "cat-pasta",
    name: "Wild Mushroom & Black Truffle Risotto",
    description: "Acquerello carnaroli rice, chanterelle mushrooms, black truffle butter, and crispy sage leaves.",
    price_cents: 2600,
    image_url: "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    sort_order: 8,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-tiramisu",
    category_id: "cat-desserts",
    name: "Classic Venetian Tiramisu",
    description: "House-made ladyfingers soaked in single-origin espresso and dark rum, layered with mascarpone cream.",
    price_cents: 1200,
    image_url: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 9,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-fondant",
    category_id: "cat-desserts",
    name: "Warm Valrhona Chocolate Fondant",
    description: "Molten dark chocolate lava cake served warm with Madagascar vanilla bean gelato and salted caramel drizzle.",
    price_cents: 1350,
    image_url: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 10,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-hibiscus",
    category_id: "cat-drinks",
    name: "Artisanal Hibiscus & Passionfruit Iced Tea",
    description: "Organic steeped hibiscus petals, fresh passionfruit puree, mint leaf, and organic agave.",
    price_cents: 650,
    image_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 11,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "item-tonic",
    category_id: "cat-drinks",
    name: "Espresso Tonic with Blood Orange Peel",
    description: "Double shot of single-origin espresso poured over craft fever-tree tonic and garnished with blood orange zest.",
    price_cents: 700,
    image_url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    sort_order: 12,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const UNIQUE_DISH_IMAGES: Record<string, string> = {
  // Pizza (8 unique photos)
  "veg pizza": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
  "cheese pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
  "sweet corn pizza": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
  "onion capsicum pizza": "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80",
  "paneer pizza": "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
  "punjabi tadka pizza": "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
  "kullad pizza": "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80",
  "mushroom pizza": "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=80",

  // Rolls (4 unique photos)
  "spring roll": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  "paneer roll": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
  "cheese paneer roll": "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80",
  "special roll": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80",

  // Chowmein & Noodles (5 unique photos)
  "veg chowmein": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
  "cheese chowmein": "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=800&q=80",
  "paneer chowmein": "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
  "manchurian chowmein": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
  "hakka noodles": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",

  // Sandwiches (4 unique photos)
  "veg grill sandwich": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
  "veg cheese sandwich": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
  "paneer cheese sandwich": "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80",
  "veg grill garlic bread": "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80",

  // Maggi (8 unique photos)
  "plain maggi": "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80",
  "masala maggi": "https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=800&q=80",
  "peri peri masala maggi": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
  "veg maggi": "https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=800&q=80",
  "cheese maggi": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
  "tanduri cheese maggi": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  "paneer maggi": "https://images.unsplash.com/photo-1598866594230-a7c12756260f?auto=format&fit=crop&w=800&q=80",
  "cheese baked maggi": "https://images.unsplash.com/photo-1611270629569-8b357cb88da9?auto=format&fit=crop&w=800&q=80",

  // Burgers (5 unique photos)
  "aloo tikki cheese burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  "paneer tikki burger": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
  "chowmein burger": "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80",
  "maharaja burger": "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80",
  "double cheese burger": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80",

  // Pasta (4 unique photos)
  "red pasta": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80",
  "white pasta": "https://images.unsplash.com/photo-1516100882582-96c3a05fe590?auto=format&fit=crop&w=800&q=80",
  "red cheese baked pasta": "https://images.unsplash.com/photo-1481070555726-e2fe8357725c?auto=format&fit=crop&w=800&q=80",
  "red tanduri cheese pasta": "https://images.unsplash.com/photo-1516100882582-96c3a05fe590?auto=format&fit=crop&w=800&q=80",

  // Momos (7 unique photos)
  "veg momos": "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80",
  "paneer momos": "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
  "veg fry momos": "https://images.unsplash.com/photo-1512152272829-e3139592d56f?auto=format&fit=crop&w=800&q=80",
  "kurkure momos": "https://images.unsplash.com/photo-1582196016295-f8c8bd4b3a99?auto=format&fit=crop&w=800&q=80",
  "gravy momos": "https://images.unsplash.com/photo-1596662951482-0c4ba74a6df6?auto=format&fit=crop&w=800&q=80",
  "tanduri momos": "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&q=80",
  "cheese gravy momos": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",

  // Manchurian (4 unique photos)
  "veg gravy manchurian": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80",
  "veg dry manchurian": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80",
  "chilli paneer": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
  "chilli paneer dry": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",

  // Snacks (5 unique photos)
  "french fries salted": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
  "french fries regular": "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80",
  "peri peri french fries": "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80",
  "chilli potato": "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=800&q=80",
  "honey chilli potato": "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80",

  // Pav Bhaji (2 unique photos)
  "pav bhaji": "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80",
  "extra pav": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",

  // Combos (9 unique photos)
  "combo 1 — burger + pizza cheese + french fries + coke": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
  "combo 2 — chowmein + manchurian + sandwich": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
  "combo 3 — momos + red pasta + cold coffee": "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?auto=format&fit=crop&w=800&q=80",
  "combo 4 — veg maggi + coke + burger": "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80",
  "combo 5 — mini pizza + french fries": "https://images.unsplash.com/photo-1555072956-7758afb20e8f?auto=format&fit=crop&w=800&q=80",
  "combo 6 — vada pav + cold coffee + momos": "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80",
  "combo 7 — chilli paneer + onion capsicum pizza + coke": "https://images.unsplash.com/photo-1619895092538-128341789043?auto=format&fit=crop&w=800&q=80",
  "combo 8 — cold coffee + paneer momos + vada pav + french fries": "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d5?auto=format&fit=crop&w=800&q=80",
  "combo 9 — cheese burger + grill sandwich + crunchy momos + 2 coke": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80",

  // Tea & Coffee (5 unique photos)
  "kulad chai": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
  "chai": "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80",
  "cold coffee": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
  "icm + cold coffee": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80",
  "coffee": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",

  // Gourmet Chef Specialties (Exact Fallback Data Matches)
  "truffle & wild mushroom arancini": "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80",
  "crispy calamari with saffron aioli": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
  "burrata & heirloom tomato caprese": "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80",
  "pan-seared chilean sea bass": "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
  "prime aged ribeye steak": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  "roasted organic herb chicken supreme": "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80",
  "handmade tagliatelle bolognese": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
  "wild mushroom & black truffle risotto": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80",
  "classic venetian tiramisu": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
  "warm valrhona chocolate fondant": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
  "artisanal hibiscus & passionfruit iced tea": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80",
  "espresso tonic with blood orange peel": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
};

// Specialized Unique Photo Vaults by Food Category (Ensures dish uniqueness + description match)
const PIZZA_VAULT = [
  "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1555072956-7758afb20e8f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80",
];

const BURGER_VAULT = [
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1512152272829-e3139592d56f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1582196016295-f8c8bd4b3a99?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1596662951482-0c4ba74a6df6?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&q=80",
];

const ROLL_WRAP_VAULT = [
  "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1619895092538-128341789043?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d5?auto=format&fit=crop&w=800&q=80",
];

const PASTA_VAULT = [
  "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1516100882582-96c3a05fe590?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1598866594230-a7c12756260f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1611270629569-8b357cb88da9?auto=format&fit=crop&w=800&q=80",
];

const NOODLES_CHOWMEIN_VAULT = [
  "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1623341214825-9f4f963727da?auto=format&fit=crop&w=800&q=80",
];

const MOMOS_DUMPLING_VAULT = [
  "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
];

const SANDWICH_BREAD_VAULT = [
  "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1481070555726-e2fe8357725c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
];

const SNACKS_FRIES_VAULT = [
  "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80",
];

const INDIAN_CURRY_MANCHURIAN_VAULT = [
  "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
];

const BEVERAGE_COFFEE_TEA_VAULT = [
  "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80",
];

const DESSERT_CAKE_VAULT = [
  "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
];

const GENERAL_GOURMET_VAULT = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
];

const resolvedCache = new Map<string, string>();
const usedUrls = new Set<string>();

export function resolveItemImage(
  item: { id?: string; name: string; description?: string | null; image_url?: string | null },
  categoryName?: string
): string {
  if (!item || !item.name) return GENERAL_GOURMET_VAULT[0];
  const cacheKey = `${item.id || ""}_${item.name.trim().toLowerCase()}`;
  if (resolvedCache.has(cacheKey)) {
    return resolvedCache.get(cacheKey)!;
  }

  const cleanName = item.name.trim().toLowerCase();

  // 1. Exact match from our specialized map
  if (UNIQUE_DISH_IMAGES[cleanName]) {
    const url = UNIQUE_DISH_IMAGES[cleanName];
    resolvedCache.set(cacheKey, url);
    usedUrls.add(url);
    return url;
  }

  // 2. Substring match inside UNIQUE_DISH_IMAGES
  for (const [key, url] of Object.entries(UNIQUE_DISH_IMAGES)) {
    if (cleanName.includes(key) || key.includes(cleanName)) {
      resolvedCache.set(cacheKey, url);
      usedUrls.add(url);
      return url;
    }
  }

  // 3. True custom uploaded images (e.g. Supabase storage or non-unsplash CDN)
  if (
    item.image_url &&
    typeof item.image_url === "string" &&
    item.image_url.trim().length > 0 &&
    !item.image_url.includes("unsplash.com") &&
    !item.image_url.includes("/__l5e/") &&
    !item.image_url.startsWith("/assets/") &&
    (item.image_url.startsWith("http://") || item.image_url.startsWith("https://"))
  ) {
    resolvedCache.set(cacheKey, item.image_url);
    usedUrls.add(item.image_url);
    return item.image_url;
  }

  // 4. Intelligent Description + Category + Name Keyword Matching with Unique Collision-Free Allocation
  const fullContext = `${cleanName} ${item.description ?? ""} ${categoryName ?? ""}`.toLowerCase();
  let selectedVault = GENERAL_GOURMET_VAULT;

  if (fullContext.includes("pizza")) {
    selectedVault = PIZZA_VAULT;
  } else if (fullContext.includes("burger") || fullContext.includes("tikki") || fullContext.includes("vada pav")) {
    selectedVault = BURGER_VAULT;
  } else if (fullContext.includes("momo") || fullContext.includes("dumpling") || fullContext.includes("dimsum")) {
    selectedVault = MOMOS_DUMPLING_VAULT;
  } else if (fullContext.includes("chowmein") || fullContext.includes("noodle") || fullContext.includes("hakka") || fullContext.includes("ramen") || fullContext.includes("maggi")) {
    selectedVault = NOODLES_CHOWMEIN_VAULT;
  } else if (fullContext.includes("pasta") || fullContext.includes("spaghetti") || fullContext.includes("macaroni") || fullContext.includes("risotto")) {
    selectedVault = PASTA_VAULT;
  } else if (fullContext.includes("roll") || fullContext.includes("wrap") || fullContext.includes("burrito") || fullContext.includes("kathi")) {
    selectedVault = ROLL_WRAP_VAULT;
  } else if (fullContext.includes("sandwich") || fullContext.includes("garlic bread") || fullContext.includes("toast") || fullContext.includes("panini") || fullContext.includes("pav")) {
    selectedVault = SANDWICH_BREAD_VAULT;
  } else if (fullContext.includes("fries") || fullContext.includes("potato") || fullContext.includes("wedges") || fullContext.includes("snack") || fullContext.includes("crispy") || fullContext.includes("arancini")) {
    selectedVault = SNACKS_FRIES_VAULT;
  } else if (fullContext.includes("coffee") || fullContext.includes("chai") || fullContext.includes("tea") || fullContext.includes("mojito") || fullContext.includes("shake") || fullContext.includes("beverage") || fullContext.includes("drink") || fullContext.includes("cold") || fullContext.includes("tonic")) {
    selectedVault = BEVERAGE_COFFEE_TEA_VAULT;
  } else if (fullContext.includes("cake") || fullContext.includes("dessert") || fullContext.includes("tiramisu") || fullContext.includes("gelato") || fullContext.includes("chocolate") || fullContext.includes("sweet") || fullContext.includes("fondant")) {
    selectedVault = DESSERT_CAKE_VAULT;
  } else if (fullContext.includes("paneer") || fullContext.includes("manchurian") || fullContext.includes("curry") || fullContext.includes("masala") || fullContext.includes("tadka") || fullContext.includes("gravy") || fullContext.includes("bhaji")) {
    selectedVault = INDIAN_CURRY_MANCHURIAN_VAULT;
  } else if (fullContext.includes("fish") || fullContext.includes("sea bass") || fullContext.includes("calamari") || fullContext.includes("prawn") || fullContext.includes("seafood")) {
    selectedVault = [
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80"
    ];
  } else if (fullContext.includes("chicken") || fullContext.includes("steak") || fullContext.includes("meat") || fullContext.includes("ribeye") || fullContext.includes("bolognese")) {
    selectedVault = [
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80"
    ];
  }

  // Find the first URL in selectedVault not yet used
  for (const url of selectedVault) {
    if (!usedUrls.has(url)) {
      usedUrls.add(url);
      resolvedCache.set(cacheKey, url);
      return url;
    }
  }

  // If all in selectedVault are used, find first unused across ALL vaults
  const allVaults = [
    PIZZA_VAULT, BURGER_VAULT, MOMOS_DUMPLING_VAULT, NOODLES_CHOWMEIN_VAULT,
    PASTA_VAULT, ROLL_WRAP_VAULT, SANDWICH_BREAD_VAULT, SNACKS_FRIES_VAULT,
    BEVERAGE_COFFEE_TEA_VAULT, DESSERT_CAKE_VAULT, INDIAN_CURRY_MANCHURIAN_VAULT, GENERAL_GOURMET_VAULT
  ];
  for (const v of allVaults) {
    for (const url of v) {
      if (!usedUrls.has(url)) {
        usedUrls.add(url);
        resolvedCache.set(cacheKey, url);
        return url;
      }
    }
  }

  // If somehow every single photo across all vaults is used, use deterministic hash modulo
  const seed = (item.id || item.name).trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const fallbackUrl = selectedVault[hash % selectedVault.length];
  resolvedCache.set(cacheKey, fallbackUrl);
  return fallbackUrl;
}
