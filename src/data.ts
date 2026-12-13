// ---------- Types ----------
export type Category = "Filipino" | "Mains" | "Starters" | "Desserts" | "Drinks";
export type Station = "Grill" | "Fry" | "Cold" | "Dessert" | "Bar" | "Expo";
export type MenuPeriod = "All Day" | "Breakfast" | "Lunch" | "Dinner" | "Happy Hour";
export type Fulfillment = "Dine-In" | "Pickup" | "Take-Out" | "Delivery";
export type Status = "received" | "accepted" | "preparing" | "ready" | "served" | "completed" | "cancelled" | "refunded" | "on_hold" | "rejected";
export type ItemStatus = "pending" | "preparing" | "ready" | "served" | "void";
export type Course = "Starter" | "Main" | "Dessert" | "Drink";
export type PayMethod = "GCash" | "Card" | "Bank Transfer" | "Cash" | "Gift Card";
export type PayStatus = "Simulated paid" | "Paid" | "Pending verification" | "Pay on Delivery" | "Pay on Pickup" | "Pay at Counter" | "Refunded";

export interface ModOption { label: string; price: number; available?: boolean }
export interface ModGroup { name: string; required: boolean; multi: boolean; options: ModOption[] }
export interface MenuItem {
  id: string; name: string; category: Category; price: number; cost: number; station: Station;
  allergens: string[]; menuPeriod: MenuPeriod; description: string; ingredients: string[];
  tags: string[]; dietary: string[]; rating: number; reviews: number; prep: number; calories: number; image: string;
  available: boolean; archived?: boolean; bestseller?: boolean; chefPick?: boolean; featured?: boolean; modifiers: ModGroup[];
}
export interface ComboDeal { id: string; name: string; description: string; itemIds: string[]; price: number; save: number; badge: string; image: string }
export interface CartItem { key: string; productId: string; qty: number; mods: string[]; modPrice: number; note: string; seat?: number; course?: Course }
export interface OrderItem { productId: string; name: string; qty: number; mods: string[]; price: number; status?: ItemStatus; course?: Course; seat?: number; station?: Station; allergens?: string[]; note?: string; comped?: boolean }
export interface FulfillmentPreference { type: Fulfillment; table?: string; time?: string; address?: string; phone?: string; landmark?: string; zone?: string }
export interface Order {
  id: string; customerId: string; customerName: string; createdAt: string; items: OrderItem[]; fulfillment: FulfillmentPreference;
  payment: { method: PayMethod; status: PayStatus; ref?: string }; status: Status; subtotal: number; discount: number; tax: number;
  serviceCharge?: number; tip?: number; fee: number; total: number; promo?: string; pointsAwarded?: number; reviewed?: boolean;
  note?: string; rush?: boolean; dietary?: string[]; utensils?: boolean; scheduledFor?: string; rejectReason?: string;
  serverName?: string; checkInTime?: string; visitType?: "Walk-In" | "Reservation" | "Online Delivery" | "Take-Out" | "Pickup";
  customerEmail?: string; customerPhone?: string; customerAddress?: string; timestamps?: Partial<Record<Status, string>>;
}
export interface CustomerProfile { id: string; name: string; email: string; phone: string; image: string; memberSince: string; dietaryPrefs?: string[]; allergies?: string[] }
export type NotifCat = "Order" | "Promotion" | "Reservation" | "Reward" | "Review" | "Account";
export interface AppNotification { id: string; key: string; cat: NotifCat; title: string; body: string; at: string; read: boolean; to: string }
export type NotificationPreferences = Record<NotifCat, boolean> & { analytics: boolean; personalized: boolean };
export interface Reservation { id: string; date: string; time: string; guests: number; occasion: string; venue: string; name: string; email: string; phone: string; requests: string; message: string; status: "Pending" | "Confirmed" | "Seated" | "Completed" | "Cancelled" | "No-Show"; table?: string; customerId?: string }
export interface Ingredient { id: string; name: string; category: "Protein" | "Produce" | "Pantry" | "Dairy" | "Beverage"; qty: number; unit: string; min: number; supplier: string; cost: number; expiry?: string }
export interface RecipeIngredient { ingredientId: string; qty: number; unit: string }
export interface Recipe { productId: string; items: RecipeIngredient[]; steps?: string[]; platingNotes?: string; updatedAt: string }
export interface ProductReview { id: string; productId: string; name: string; rating: number; comment: string; date: string; verified: boolean; reply?: string; hidden?: boolean }
export type Perm = "dashboard" | "menu" | "inventory" | "orders" | "customers" | "reservations" | "promotions" | "reports" | "staff" | "settings";
export type StaffPermissions = Record<Perm, boolean>;
export interface StaffMember { id: string; name: string; username: string; email: string; phone: string; role: "Administrator" | "Kitchen Staff" | "Floor Service"; status: "Active" | "Inactive"; lastLogin: string; password: string; pin: string; perms: StaffPermissions }
export interface Promotion { id: string; title: string; category: string; description: string; discount: string; code: string; expiry: string; active: boolean; redemptions: number; minSpend?: number; limit?: number }
export interface TableT { id: string; seats: number; state: "Available" | "Reserved" | "Seated" | "Ordered" | "Food Ready" | "Needs Attention" | "Bill Requested" | "Cleaning" | "Occupied" | "Order Pending"; guest?: string; orderId?: string; request?: string; zone: string; server?: string; seatedAt?: string }
export interface Ticket { id: string; customer: string; channel: "Live Chat" | "Email" | "Phone"; subject: string; status: "Open" | "In Progress" | "Resolved"; at: string }
export interface DayStat { d: string; rev: number; orders: number; newCustomers: number; refunds: number; voids: number; avgPrepMin: number; foodCostPct: number; tips: number; cat: Record<Category, number>; type: Record<Fulfillment, number> }

export interface ServiceRequest { id: string; tableId: string; type: "Call Waiter" | "Request Bill" | "Water & Cutlery" | "Food Ready" | "Guest Arrived"; note?: string; status: "Open" | "Acknowledged" | "Resolved"; createdAt: string; ackAt?: string; resolvedAt?: string; by?: string }
export interface WaitlistEntry { id: string; name: string; phone: string; guests: number; quotedMin: number; status: "Waiting" | "Notified" | "Seated" | "No-Show" | "Cancelled"; createdAt: string; note?: string }
export interface Supplier { id: string; name: string; contact: string; phone: string; category: string; leadDays: number }
export interface PurchaseOrder { id: string; supplier: string; ingredient: string; qty: number; unit: string; totalCost: number; status: "Draft" | "Sent" | "Received" | "Cancelled"; date: string }
export interface WastageLog { id: string; ingredientId: string; name: string; qty: number; unit: string; reason: string; cost: number; date: string }
export interface GiftCard { code: string; balance: number; initial: number; owner: string; active: boolean; purchasedAt: string }
export interface ShiftEntry { id: string; staffId: string; name: string; role: string; date: string; start: string; end: string; clockedIn?: string; clockedOut?: string; sales: number; tips: number }
export interface CashSession { id: string; openedAt: string; openedBy: string; openingFloat: number; cashSales: number; cashOut: number; status: "Open" | "Closed"; closedAt?: string; counted?: number }
export interface AuditEntry { id: string; at: string; actor: string; action: string; target: string }
export interface ChatMsg { id: string; from: "Kitchen" | "Service" | "Admin"; sender: string; text: string; at: string }
export type AlertTarget = "Admin" | "Kitchen" | "Service" | "Customer";
export interface SystemAlert { id: string; from: "Admin" | "Kitchen" | "Service"; sender: string; targets: AlertTarget[]; severity: "Info" | "Warning" | "Emergency"; title: string; message: string; at: string; dismissedBy: string[] }
export type DMChannel = "customer-admin" | "kitchen-group" | "service-group" | "kitchen-service";
export interface DirectMessage { id: string; channel: DMChannel; from: "Customer" | "Admin" | "Kitchen" | "Service"; sender: string; senderRole?: string; customerId?: string; text: string; at: string }

// ---------- Helpers ----------
export const TODAY = new Date(2026, 11, 11, 19, 40);
export const peso = (n: number) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;

export const ALLERGENS = ["Shellfish", "Dairy", "Peanuts", "Soy", "Gluten", "Egg", "Tree Nuts"];
export const DELIVERY_ZONES = [
  { name: "BGC & McKinley", fee: 69, min: 350, eta: "25–35 min" },
  { name: "Makati CBD & Rockwell", fee: 99, min: 500, eta: "35–45 min" },
  { name: "Ortigas & Kapitolyo", fee: 129, min: 700, eta: "40–55 min" },
  { name: "Quezon City / Alabang", fee: 169, min: 1000, eta: "50–65 min" },
];

// ---------- Modifiers ----------
const mDone: ModGroup = { name: "Doneness", required: true, multi: false, options: [{ label: "Medium Rare", price: 0 }, { label: "Medium", price: 0 }, { label: "Well Done", price: 0 }] };
const mRice: ModGroup = { name: "Rice", required: true, multi: false, options: [{ label: "Steamed Rice", price: 0 }, { label: "Garlic Rice", price: 35 }, { label: "Java Rice", price: 45 }] };
const mAdd: ModGroup = { name: "Add-ons", required: false, multi: true, options: [{ label: "Extra Sauce", price: 25 }, { label: "Salted Egg", price: 30 }, { label: "Atchara", price: 20 }] };
const mSize: ModGroup = { name: "Size", required: true, multi: false, options: [{ label: "Regular", price: 0 }, { label: "Large", price: 40 }] };
const mSweet: ModGroup = { name: "Sweetness", required: false, multi: false, options: [{ label: "Less Sweet", price: 0 }, { label: "Standard", price: 0 }, { label: "Extra Sweet", price: 0 }] };
const mTop: ModGroup = { name: "Toppings", required: false, multi: true, options: [{ label: "Ube Halaya", price: 35 }, { label: "Vanilla Gelato", price: 60 }, { label: "Toasted Pinipig", price: 20 }] };
const mTruffle: ModGroup = { name: "Finish", required: false, multi: true, options: [{ label: "Shaved Truffle", price: 180 }, { label: "Parmesan Crisp", price: 60 }] };

type Seed = [string, Category, number, string, string[], string[], number, number, string, Partial<MenuItem>?];
const S: Seed[] = [
  ["Lunar Wagyu Tenderloin", "Mains", 2450, "A5-grade tenderloin seared over binchotan, black garlic jus and smoked potato purée.", ["Wagyu", "Black Garlic", "Potato", "Butter"], ["Signature"], 25, 780, "1558030006-450675393462", { featured: true, chefPick: true, station: "Grill", allergens: ["Dairy"], menuPeriod: "Dinner", modifiers: [mDone, mTruffle] }],
  ["Crescent Burrata", "Starters", 620, "Creamy burrata, heirloom tomato, calamansi oil and basil ash.", ["Burrata", "Tomato", "Calamansi", "Basil"], ["Vegetarian"], 8, 340, "1608897013039-887f21d8c804", { dietary: ["Vegetarian", "Gluten-Free"], featured: true, station: "Cold", allergens: ["Dairy"], menuPeriod: "All Day" }],
  ["Midnight Black Truffle Risotto", "Mains", 1180, "Carnaroli rice, black truffle, aged parmesan and brown butter.", ["Arborio Rice", "Black Truffle", "Parmesan", "Butter"], ["Vegetarian"], 22, 690, "1476124369491-e7addf5db371", { dietary: ["Vegetarian"], bestseller: true, station: "Grill", allergens: ["Dairy"], menuPeriod: "Dinner", modifiers: [mTruffle] }],
  ["Eclipse Lobster Bisque", "Starters", 780, "Velvet lobster bisque, cognac cream and chive oil.", ["Lobster", "Cream", "Cognac", "Shallot"], ["Seafood"], 12, 420, "1547592166-23ac45744acd", { chefPick: true, station: "Cold", allergens: ["Shellfish", "Dairy"], menuPeriod: "Dinner" }],
  ["Celestial Sea Bass", "Mains", 1480, "Pan-roasted Chilean sea bass, miso beurre blanc, charred bok choy.", ["Sea Bass", "Miso", "Bok Choy", "Butter"], ["Seafood"], 20, 560, "1519708227418-c8fd9a32b7a2", { featured: true, station: "Grill", allergens: ["Dairy", "Soy"], menuPeriod: "Dinner" }],
  ["Starlit Duck Breast", "Mains", 1320, "Dry-aged duck, tamarind glaze, roasted squash and pickled cherries.", ["Duck", "Tamarind", "Squash", "Cherry"], ["Gluten-Free"], 24, 640, "1432139555190-58524dae6a55", { dietary: ["Gluten-Free"], station: "Grill", allergens: [], menuPeriod: "Dinner", modifiers: [mDone] }],
  ["Nebula Lamb Rack", "Mains", 1890, "Herb-crusted lamb rack, mint gremolata and ratatouille.", ["Lamb", "Mint", "Eggplant", "Zucchini"], ["Signature"], 28, 820, "1514516345957-556ca7d90a29", { station: "Grill", allergens: [], menuPeriod: "Dinner", modifiers: [mDone] }],
  ["Orbit Scallop Crudo", "Starters", 690, "Hokkaido scallops, green mango, chili and coconut vinegar.", ["Scallop", "Green Mango", "Chili", "Coconut Vinegar"], ["Seafood", "Gluten-Free", "Spicy"], 10, 210, "1599021456807-25db0f974333", { dietary: ["Gluten-Free", "Spicy"], station: "Cold", allergens: ["Shellfish"], menuPeriod: "Happy Hour" }],
  ["Twilight Mushroom Tart", "Starters", 520, "Wild mushroom duxelles, gruyère and thyme on flaky pastry.", ["Mushroom", "Gruyère", "Thyme", "Pastry"], ["Vegetarian"], 12, 380, "1506354666786-959d6d497f1a", { dietary: ["Vegetarian"], station: "Fry", allergens: ["Dairy", "Gluten"], menuPeriod: "Lunch" }],
  ["Adobo sa Gata", "Filipino", 480, "Heritage chicken and pork adobo simmered in coconut cream and cane vinegar.", ["Chicken", "Pork Belly", "Coconut Milk", "Soy Sauce", "Garlic"], ["Classic"], 18, 720, "1569058242253-92a9c755a0ec", { bestseller: true, featured: true, station: "Grill", allergens: ["Soy"], menuPeriod: "All Day", modifiers: [mRice, mAdd] }],
  ["Sinigang na Baboy", "Filipino", 520, "Tamarind broth, pork ribs, kangkong, radish and long beans.", ["Pork Ribs", "Tamarind", "Kangkong", "Radish"], ["Comfort"], 20, 540, "1547592180-85f173990554", { station: "Grill", allergens: [], menuPeriod: "Lunch", modifiers: [mRice, mSize] }],
  ["Chicken Inasal", "Filipino", 420, "Bacolod-style grilled chicken, annatto oil, sinamak and garlic rice.", ["Chicken", "Annatto", "Lemongrass", "Calamansi"], ["Grilled", "Halal"], 18, 610, "1598515214211-89d3c73ae83b", { bestseller: true, dietary: ["Halal", "Gluten-Free"], station: "Grill", allergens: [], menuPeriod: "All Day", modifiers: [mRice, mAdd] }],
  ["Kare-Kare", "Filipino", 680, "Oxtail and tripe in roasted peanut sauce with bagoong alamang.", ["Oxtail", "Peanut", "Eggplant", "Bagoong"], ["Classic"], 25, 890, "1604908176997-125f25cc6f3d", { chefPick: true, station: "Grill", allergens: ["Peanuts", "Shellfish"], menuPeriod: "All Day", modifiers: [mRice, mAdd] }],
  ["Sizzling Sisig", "Filipino", 450, "Crisp pork jowl, chicken liver, chili and calamansi on a hot plate.", ["Pork Jowl", "Chicken Liver", "Chili", "Calamansi", "Egg"], ["Spicy"], 15, 680, "1555939594-58d7cb561ad1", { bestseller: true, dietary: ["Spicy"], station: "Grill", allergens: ["Egg", "Soy"], menuPeriod: "Happy Hour", modifiers: [mRice, mAdd] }],
  ["Lechon Kawali", "Filipino", 540, "Twice-cooked pork belly with lechon liver sauce.", ["Pork Belly", "Garlic", "Liver Sauce"], ["Crispy"], 20, 920, "1544025162-d76694265947", { station: "Fry", allergens: ["Soy"], menuPeriod: "Lunch", modifiers: [mRice, mAdd] }],
  ["Crispy Pata", "Filipino", 980, "Slow-braised then fried pork knuckle, soy-vinegar dip. Serves 3–4.", ["Pork Knuckle", "Soy Sauce", "Vinegar", "Garlic"], ["Sharing"], 35, 1450, "1606851094655-b2593a9af63f", { station: "Fry", allergens: ["Soy"], menuPeriod: "Dinner", modifiers: [mAdd] }],
  ["Seafood Kare-Kare", "Filipino", 820, "Prawns, mussels and squid in peanut sauce with sautéed shrimp paste.", ["Prawns", "Mussels", "Squid", "Peanut"], ["Seafood"], 25, 760, "1565557623262-b51c2513a641", { station: "Grill", allergens: ["Shellfish", "Peanuts"], menuPeriod: "Dinner", modifiers: [mRice] }],
  ["Bistek Tagalog", "Filipino", 490, "Beef sirloin in calamansi-soy with caramelized onion rings.", ["Beef Sirloin", "Calamansi", "Soy Sauce", "Onion"], ["Classic"], 18, 640, "1546833999-b9f581a1996d", { station: "Grill", allergens: ["Soy"], menuPeriod: "Breakfast", modifiers: [mRice] }],
  ["Pinakbet", "Filipino", 360, "Ilocano vegetable stew with squash, okra, ampalaya and bagoong.", ["Squash", "Okra", "Ampalaya", "Bagoong"], ["Vegetable"], 15, 320, "1512621776951-a57141f2eefd", { dietary: ["Vegetarian", "Gluten-Free"], station: "Cold", allergens: ["Shellfish"], menuPeriod: "Lunch", modifiers: [mRice] }],
  ["Lumpiang Shanghai", "Starters", 320, "Hand-rolled pork spring rolls with sweet chili dip.", ["Pork", "Carrot", "Wrapper", "Chili"], ["Crispy"], 12, 450, "1606525437679-037aca74a3e9", { bestseller: true, station: "Fry", allergens: ["Gluten", "Egg"], menuPeriod: "Happy Hour" }],
  ["Ukoy Fritters", "Starters", 290, "Crisp shrimp and bean sprout fritters, spiced vinegar.", ["Shrimp", "Bean Sprouts", "Vinegar"], ["Seafood"], 10, 380, "1625944230945-1b7dd3b949ab", { station: "Fry", allergens: ["Shellfish", "Gluten"], menuPeriod: "Happy Hour" }],
  ["Kinilaw na Tanigue", "Starters", 460, "Spanish mackerel cured in coconut vinegar, ginger and siling labuyo.", ["Tanigue", "Coconut Vinegar", "Ginger", "Chili"], ["Gluten-Free", "Spicy"], 10, 190, "1535399831218-d5bd36d1a6b3", { dietary: ["Gluten-Free", "Spicy"], station: "Cold", allergens: [], menuPeriod: "Happy Hour" }],
  ["Calamansi Cooler", "Drinks", 180, "Fresh calamansi, honey and sparkling water over crushed ice.", ["Calamansi", "Honey", "Soda"], ["Refreshing"], 4, 110, "1513558161293-cdaf765ed2fd", { dietary: ["Vegan", "Gluten-Free"], station: "Bar", allergens: [], menuPeriod: "All Day", modifiers: [mSize, mSweet] }],
  ["Mango Shake", "Drinks", 220, "Guimaras carabao mango blended silky smooth.", ["Mango", "Milk", "Ice"], ["Bestseller"], 5, 260, "1546173159-315724a31696", { bestseller: true, dietary: ["Vegetarian", "Gluten-Free"], station: "Bar", allergens: ["Dairy"], menuPeriod: "All Day", modifiers: [mSize, mSweet] }],
  ["Ube Latte", "Drinks", 240, "Purple yam, espresso and steamed oat milk.", ["Ube", "Espresso", "Oat Milk"], ["Signature"], 5, 210, "1541167760496-1628856ab772", { dietary: ["Vegan"], station: "Bar", allergens: [], menuPeriod: "Breakfast", modifiers: [mSize, mSweet] }],
  ["Sago't Gulaman", "Drinks", 160, "Brown-sugar syrup, pandan jelly and tapioca pearls.", ["Brown Sugar", "Sago", "Gulaman", "Pandan"], ["Classic"], 3, 230, "1558857563-b371033873b8", { dietary: ["Vegan", "Gluten-Free"], station: "Bar", allergens: [], menuPeriod: "All Day", modifiers: [mSize, mSweet] }],
  ["Tropical Moon Mocktail", "Drinks", 260, "Pineapple, passion fruit, lime and butterfly pea float.", ["Pineapple", "Passion Fruit", "Lime", "Butterfly Pea"], ["Zero-Proof"], 5, 150, "1544145945-f90425340c7e", { dietary: ["Vegan", "Gluten-Free"], station: "Bar", allergens: [], menuPeriod: "Happy Hour", modifiers: [mSweet] }],
  ["Eclipse Old Fashioned", "Drinks", 420, "Barrel-aged rum, muscovado, cacao bitters and orange.", ["Rum", "Muscovado", "Bitters", "Orange"], ["Cocktail", "21+"], 5, 190, "1514362545857-3bc16c4c7d1b", { chefPick: true, station: "Bar", allergens: [], menuPeriod: "Happy Hour" }],
  ["Full Moon Martini", "Drinks", 450, "Gin, lychee, elderflower and a whisper of jasmine.", ["Gin", "Lychee", "Elderflower", "Jasmine"], ["Cocktail", "21+"], 5, 180, "1575023782549-62ca0d244b39", { station: "Bar", allergens: [], menuPeriod: "Happy Hour" }],
  ["Ube Cheesecake", "Desserts", 320, "Basque-burnt ube cheesecake with coconut cream.", ["Ube", "Cream Cheese", "Coconut Cream", "Egg"], ["Signature"], 6, 480, "1533134242443-d4fd215305ad", { bestseller: true, featured: true, dietary: ["Vegetarian"], station: "Dessert", allergens: ["Dairy", "Egg"], menuPeriod: "All Day", modifiers: [mTop] }],
  ["Halo-Halo Royale", "Desserts", 290, "Shaved ice, sweet beans, leche flan, ube and pinipig.", ["Ice", "Ube", "Leche Flan", "Beans", "Milk"], ["Classic"], 6, 420, "1563805042-7684c019e1cb", { dietary: ["Vegetarian"], station: "Dessert", allergens: ["Dairy", "Egg"], menuPeriod: "All Day", modifiers: [mTop] }],
  ["Leche Flan", "Desserts", 220, "Duck-egg custard with dark caramel.", ["Duck Egg", "Milk", "Sugar"], ["Gluten-Free"], 4, 340, "1528975604071-b4dc52a2d18c", { dietary: ["Gluten-Free", "Vegetarian"], station: "Dessert", allergens: ["Egg", "Dairy"], menuPeriod: "All Day" }],
  ["Bibingka", "Desserts", 240, "Banana-leaf rice cake, salted egg and kesong puti.", ["Rice Flour", "Salted Egg", "Kesong Puti", "Coconut"], ["Seasonal"], 12, 390, "1551024601-bec78aea704b", { dietary: ["Vegetarian"], station: "Dessert", allergens: ["Egg", "Dairy"], menuPeriod: "Breakfast" }],
  ["Puto Bumbong", "Desserts", 230, "Purple sticky rice, muscovado, margarine and grated coconut.", ["Pirurutong", "Muscovado", "Coconut"], ["Seasonal"], 10, 330, "1488477181946-6428a0291777", { dietary: ["Vegan"], station: "Dessert", allergens: [], menuPeriod: "Breakfast", modifiers: [mTop] }],
  ["Mango Float", "Desserts", 260, "Layers of graham, cream and ripe carabao mango.", ["Mango", "Graham", "Cream"], ["Chilled"], 4, 410, "1488900128323-21503983a07e", { dietary: ["Vegetarian"], station: "Dessert", allergens: ["Dairy", "Gluten"], menuPeriod: "All Day", modifiers: [mTop] }],
  ["Moonstone Chocolate Sphere", "Desserts", 480, "Dark Davao chocolate dome melted tableside with warm cacao.", ["Davao Chocolate", "Cream", "Hazelnut"], ["Tableside"], 8, 560, "1606313564200-e75d5e30476c", { chefPick: true, dietary: ["Vegetarian"], station: "Dessert", allergens: ["Dairy", "Tree Nuts"], menuPeriod: "Dinner" }],
  ["Turon à la Mode", "Desserts", 210, "Caramelized banana-jackfruit spring rolls, vanilla gelato.", ["Saba Banana", "Jackfruit", "Wrapper", "Gelato"], ["Crispy"], 8, 380, "1567206563064-6f60f40a2b57", { dietary: ["Vegetarian"], station: "Dessert", allergens: ["Gluten", "Dairy"], menuPeriod: "All Day" }],
];

export const SEED_PRODUCTS: MenuItem[] = S.map((s, i) => {
  const r = rng(i + 7);
  const price = s[2];
  return {
    id: "P" + String(i + 1).padStart(3, "0"), name: s[0], category: s[1], price, cost: Math.round(price * (0.28 + r() * 0.1)),
    station: "Grill", allergens: [], menuPeriod: "All Day", description: s[3], ingredients: s[4], tags: s[5],
    prep: s[6], calories: s[7], image: U(s[8]), dietary: [], rating: +(4.3 + r() * 0.65).toFixed(1), reviews: 60 + Math.floor(r() * 640),
    available: i !== 16, modifiers: [], ...s[9],
  };
});

export const COMBOS: ComboDeal[] = [
  { id: "CB-1", name: "Moonlit Filipino Feast", description: "Adobo sa Gata + Sizzling Sisig + 2 Mango Shakes + Leche Flan", itemIds: ["P010", "P014", "P024", "P032"], price: 1180, save: 210, badge: "Best Value", image: U("1569058242253-92a9c755a0ec") },
  { id: "CB-2", name: "Celestial Date Night", description: "Crescent Burrata + Lunar Wagyu Tenderloin + Ube Cheesecake + 2 Coolers", itemIds: ["P002", "P001", "P030", "P023"], price: 3390, save: 360, badge: "For Two", image: U("1558030006-450675393462") },
  { id: "CB-3", name: "Happy Hour Barkada Box", description: "Lumpiang Shanghai + Sizzling Sisig + Ukoy + 2 Eclipse Old Fashioneds", itemIds: ["P020", "P014", "P021", "P028"], price: 1650, save: 250, badge: "5–7 PM", image: U("1555939594-58d7cb561ad1") },
];

export const CATEGORIES: Category[] = ["Filipino", "Mains", "Starters", "Desserts", "Drinks"];
export const STATIONS: Station[] = ["Expo", "Grill", "Fry", "Cold", "Dessert", "Bar"];
export const FALLBACK_IMG = U("1504674900247-0877df9cc836");

// ---------- People ----------
const FIRST = ["Isabela", "Marco", "Andrea", "Rafael", "Camille", "Miguel", "Bianca", "Paolo", "Sofia", "Gabriel", "Patricia", "Joaquin", "Ysabel", "Enzo", "Kristine", "Lorenzo", "Alyssa", "Nathan", "Danica", "Carlo", "Trisha", "Diego", "Angela", "Luis", "Margaux", "Tomas", "Bea", "Javier", "Celine", "Adrian", "Nicole", "Vince", "Mika", "Ramon", "Hannah", "Elias"];
const LAST = ["Santos", "Reyes", "Cruz", "Bautista", "Garcia", "Mendoza", "Villanueva", "Ramos", "Aquino", "Navarro", "Castillo", "Fernandez", "Lim", "Tan", "Dela Cruz", "Soriano", "Domingo", "Salazar"];
export const ME: CustomerProfile = { id: "C-1001", name: "Luna Dimaculangan", email: "luna.d@moonmail.ph", phone: "0917 482 6650", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=70", memberSince: "2023-12-14", dietaryPrefs: [], allergies: [] };

export interface AdminCustomer { id: string; name: string; email: string; phone: string; tier: string; orders: number; spent: number; points: number; last: string; status: "Active" | "Inactive"; favorite: string; since: string; segment: "VIP" | "Regular" | "New" | "Lapsed" }
export const tierOf = (p: number) => (p >= 2000 ? "Platinum" : p >= 1000 ? "Gold" : "Silver");

// ---------- Historical + Live orders ----------
const STATUSES_LIVE: Status[] = ["received", "received", "received", "accepted", "accepted", "preparing", "preparing", "preparing", "preparing", "ready", "ready", "ready", "served", "on_hold"];
const SERVERS = ["Aurora Pascual", "Liwayway Tolentino", "Marco Reyes"];
function mkOrder(n: number, r: () => number, date: Date, cust: { id: string; name: string }, status: Status, products: MenuItem[]): Order {
  const lines = 1 + Math.floor(r() * 3);
  const items: OrderItem[] = [];
  for (let k = 0; k < lines; k++) {
    const p = products[Math.floor(r() * products.length)];
    if (items.some((x) => x.productId === p.id)) continue;
    const mods = p.modifiers.filter((g) => g.required).map((g) => g.options[0].label);
    const ist: ItemStatus = status === "completed" || status === "served" ? "served" : status === "ready" ? "ready" : status === "preparing" ? (r() > .4 ? "preparing" : "ready") : "pending";
    const course: Course = p.category === "Starters" ? "Starter" : p.category === "Desserts" ? "Dessert" : p.category === "Drinks" ? "Drink" : "Main";
    items.push({ productId: p.id, name: p.name, qty: 1 + Math.floor(r() * 2), mods, price: p.price, status: ist, course, seat: 1 + (k % 4), station: p.station, allergens: p.allergens });
  }
  const types: Fulfillment[] = ["Dine-In", "Dine-In", "Pickup", "Delivery", "Take-Out"];
  const type = types[Math.floor(r() * types.length)];
  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const serviceCharge = type === "Dine-In" ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const tip = r() > 0.55 ? Math.round(subtotal * 0.05) : 0;
  const fee = type === "Delivery" ? 69 : 0;
  const methods: PayMethod[] = ["GCash", "Card", "Cash", "GCash", "Card"];
  const method = methods[Math.floor(r() * methods.length)];
  const done = status === "completed";
  const payStatus: PayStatus = status === "refunded" ? "Refunded" : method === "Cash" ? (done ? "Paid" : type === "Delivery" ? "Pay on Delivery" : type === "Dine-In" ? "Pay at Counter" : "Pay on Pickup") : "Simulated paid";
  const t0 = date.toISOString();
  const visitType: Order["visitType"] = type === "Delivery" ? "Online Delivery" : type === "Take-Out" ? "Take-Out" : type === "Pickup" ? "Pickup" : r() > 0.45 ? "Reservation" : "Walk-In";
  return {
    id: "HM-" + n, customerId: cust.id, customerName: cust.name, createdAt: t0, items,
    fulfillment: { type, table: type === "Dine-In" ? String(1 + Math.floor(r() * 14)) : undefined, time: type === "Pickup" || type === "Take-Out" ? "ASAP (20–30 min)" : undefined, address: type === "Delivery" ? "18 Bonifacio High Street, Taguig" : undefined, phone: "09171234567", zone: type === "Delivery" ? "BGC & McKinley" : undefined },
    payment: { method, status: payStatus }, status, subtotal, discount: 0, tax, serviceCharge, tip, fee, total: subtotal + tax + serviceCharge + tip + fee,
    pointsAwarded: done ? Math.floor(subtotal / 100) * 10 : undefined, reviewed: done && r() > 0.4,
    note: r() > 0.72 ? ["No onions, please", "Celebrating an anniversary", "Extra calamansi on the side", "Mild spice"][Math.floor(r() * 4)] : undefined,
    dietary: r() > 0.8 ? ["Nut allergy"] : undefined,
    utensils: type !== "Dine-In",
    rush: status === "preparing" && r() > 0.75,
    serverName: type === "Dine-In" ? SERVERS[n % SERVERS.length] : undefined,
    visitType, checkInTime: type === "Dine-In" ? new Date(date.getTime() - 12 * 60000).toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" }) : undefined,
    customerEmail: cust.id === ME.id ? ME.email : `${cust.name.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.ph`,
    customerPhone: cust.id === ME.id ? ME.phone : "0917 555 " + String(1000 + (n % 8999)),
    customerAddress: type === "Delivery" ? "18 Bonifacio High Street, Taguig" : "Dine-in / Counter",
    timestamps: { received: t0, ...(status !== "received" ? { [status]: new Date(date.getTime() + 180000).toISOString() } : {}) },
  };
}

export function buildSeedOrders(products: MenuItem[]): Order[] {
  const r = rng(42);
  const out: Order[] = [];
  let n = 1000;
  for (let i = 0; i < 36; i++) {
    const d = new Date(TODAY.getTime() - (1080 - i * 30) * 86400000 - r() * 15 * 86400000);
    d.setHours(18 + Math.floor(r() * 3), Math.floor(r() * 60));
    out.push(mkOrder(n++, r, d, { id: ME.id, name: ME.name }, i === 4 ? "refunded" : "completed", products));
  }
  for (let i = 0; i < STATUSES_LIVE.length; i++) {
    const d = new Date(TODAY.getTime() - (STATUSES_LIVE.length - i) * 3 * 60000);
    const nm = `${FIRST[i * 3 % FIRST.length]} ${LAST[i * 5 % LAST.length]}`;
    out.push(mkOrder(n++, r, d, { id: "C-" + (1010 + i), name: nm }, STATUSES_LIVE[i], products));
  }
  for (let i = 0; i < 8; i++) {
    const d = new Date(TODAY.getTime() - (90 + i * 22) * 60000);
    out.push(mkOrder(n++, r, d, { id: "C-" + (1030 + i), name: `${FIRST[(i * 7 + 2) % FIRST.length]} ${LAST[(i * 3 + 1) % LAST.length]}` }, i === 7 ? "cancelled" : "completed", products));
  }
  return out;
}

export const SEED_CUSTOMERS: AdminCustomer[] = Array.from({ length: 48 }, (_, i) => {
  const r = rng(300 + i);
  const name = i === 0 ? ME.name : `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
  const orders = 2 + Math.floor(r() * 68), spent = orders * (750 + Math.floor(r() * 1500)), points = Math.floor(spent / 100) * 10 % 3400;
  const since = new Date(2023, 11, 12 + Math.floor(r() * 1000));
  const last = new Date(TODAY.getTime() - Math.floor(r() * 180) * 86400000);
  const seg: AdminCustomer["segment"] = points >= 2000 ? "VIP" : orders <= 4 ? "New" : (TODAY.getTime() - last.getTime()) > 90 * 86400000 ? "Lapsed" : "Regular";
  return { id: "C-" + (1001 + i), name, email: name.toLowerCase().replace(/[^a-z]+/g, ".") + "@mail.ph", phone: "09" + (170000000 + Math.floor(r() * 9999999)), tier: tierOf(points), orders, spent, points, last: ymd(last), status: r() > 0.1 ? "Active" : "Inactive", favorite: SEED_PRODUCTS[Math.floor(r() * SEED_PRODUCTS.length)].name, since: ymd(since), segment: seg };
});

// ---------- Reviews ----------
const COMMENTS = [
  [5, "Every bite felt considered. The sauce alone is worth the trip."], [5, "Plated beautifully and arrived hot. Easily the best I've had in Manila."],
  [4, "Rich and balanced. Portion could be a touch bigger for the price."], [5, "My lola would approve — deeply nostalgic and refined at once."],
  [4, "Lovely texture, great service. Will order again on our next date night."], [3, "Good flavour, but it took longer than expected on a Friday."],
  [5, "Ordered twice in one week. No regrets."], [4, "Elegant take on a classic. The garnish was a nice surprise."],
  [2, "Slightly over-salted tonight. Staff were kind about it though."], [5, "Perfect with the Calamansi Cooler. Ask for extra sauce."],
];
export const SEED_REVIEWS: ProductReview[] = SEED_PRODUCTS.flatMap((p, i) =>
  Array.from({ length: 4 }, (_, k) => {
    const r = rng(i * 13 + k);
    const c = COMMENTS[(i + k * 3) % COMMENTS.length];
    const d = new Date(TODAY.getTime() - Math.floor(r() * 1080) * 86400000);
    return { id: `R-${p.id}-${k}`, productId: p.id, name: `${FIRST[(i + k * 5) % FIRST.length]} ${LAST[(i * 2 + k) % LAST.length]}`, rating: c[0] as number, comment: c[1] as string, date: ymd(d), verified: r() > 0.2, reply: k === 0 && i % 3 === 0 ? "Thank you for dining under our moon — see you soon." : undefined };
  }));

// ---------- Inventory & Suppliers & POs ----------
const ING: [string, Ingredient["category"], number, string, number, string, number, string][] = [
  ["Wagyu A5", "Protein", 6.5, "kg", 5, "Kobe Prime Imports", 8200, "2026-12-20"], ["Pork Belly", "Protein", 24, "kg", 10, "Batangas Farms", 380, "2026-12-16"], ["Chicken Thigh", "Protein", 31, "kg", 12, "Bounty Fresh", 240, "2026-12-15"],
  ["Oxtail", "Protein", 4, "kg", 6, "Batangas Farms", 520, "2026-12-18"], ["Sea Bass Fillet", "Protein", 9, "kg", 5, "Navotas Seafood Co.", 1650, "2026-12-13"], ["Prawns", "Protein", 7.5, "kg", 6, "Navotas Seafood Co.", 780, "2026-12-13"],
  ["Lobster", "Protein", 3, "kg", 4, "Navotas Seafood Co.", 2900, "2026-12-12"], ["Duck Breast", "Protein", 8, "kg", 4, "Pampanga Duckery", 950, "2026-12-19"], ["Lamb Rack", "Protein", 5.5, "kg", 3, "Kobe Prime Imports", 2100, "2026-12-22"],
  ["Kangkong", "Produce", 6, "bunch", 10, "Benguet Greens", 35, "2026-12-13"], ["Calamansi", "Produce", 18, "kg", 6, "Batangas Farms", 120, "2026-12-17"], ["Carabao Mango", "Produce", 22, "kg", 8, "Guimaras Orchard", 160, "2026-12-16"],
  ["Eggplant", "Produce", 12, "kg", 5, "Benguet Greens", 90, "2026-12-15"], ["Shallot", "Produce", 9, "kg", 4, "Benguet Greens", 140, "2026-12-28"], ["Ube", "Produce", 14, "kg", 6, "Bohol Root Co.", 110, "2026-12-24"],
  ["Arborio Rice", "Pantry", 20, "kg", 8, "Euro Pantry PH", 260, "2027-06-01"], ["Black Truffle", "Pantry", 0.4, "kg", 0.5, "Euro Pantry PH", 42000, "2026-12-21"], ["Coconut Milk", "Pantry", 40, "L", 15, "Quezon Coco", 85, "2027-03-10"],
  ["Peanut Butter", "Pantry", 11, "kg", 5, "Quezon Coco", 210, "2027-02-14"], ["Soy Sauce", "Pantry", 26, "L", 8, "Marca Piña", 70, "2027-08-01"], ["Cane Vinegar", "Pantry", 30, "L", 8, "Ilocos Sukang", 60, "2027-09-01"],
  ["Bagoong Alamang", "Pantry", 3, "kg", 4, "Ilocos Sukang", 180, "2027-01-15"], ["Butter", "Dairy", 15, "kg", 6, "Anchor Foodservice", 520, "2027-01-05"], ["Burrata", "Dairy", 18, "pc", 10, "Malagos Cheese", 210, "2026-12-14"],
  ["Parmesan", "Dairy", 5, "kg", 2, "Euro Pantry PH", 1600, "2027-02-20"], ["Cream Cheese", "Dairy", 9, "kg", 4, "Anchor Foodservice", 480, "2027-01-18"], ["Duck Egg", "Dairy", 60, "pc", 30, "Pampanga Duckery", 14, "2026-12-19"],
  ["Oat Milk", "Beverage", 24, "L", 10, "Oatside PH", 140, "2027-02-01"], ["Espresso Beans", "Beverage", 7, "kg", 3, "Sagada Roasters", 1100, "2027-04-01"], ["Barrel Rum", "Beverage", 9, "btl", 4, "Don Papa", 1450, "2028-01-01"],
  ["Gin", "Beverage", 2, "btl", 3, "Ginebra Reserve", 1250, "2028-01-01"], ["Sparkling Water", "Beverage", 96, "btl", 36, "Wilkins", 28, "2027-10-01"],
];
export const SEED_INGREDIENTS: Ingredient[] = ING.map((x, i) => ({ id: "ING-" + String(i + 1).padStart(3, "0"), name: x[0], category: x[1], qty: x[2], unit: x[3], min: x[4], supplier: x[5], cost: x[6], expiry: x[7] }));
export const SEED_RECIPES: Recipe[] = [
  { productId: "P001", items: [{ ingredientId: "ING-001", qty: 0.22, unit: "kg" }, { ingredientId: "ING-023", qty: 0.03, unit: "kg" }, { ingredientId: "ING-014", qty: 0.02, unit: "kg" }], steps: ["Bring Wagyu to room temp 15m.", "Sear over binchotan 90s per side to medium-rare.", "Rest 5m, baste with black garlic butter."], platingNotes: "Warm slate plate, quenelle potato purée, drizzle jus.", updatedAt: "2026-11-02" },
  { productId: "P003", items: [{ ingredientId: "ING-016", qty: 0.12, unit: "kg" }, { ingredientId: "ING-017", qty: 0.006, unit: "kg" }, { ingredientId: "ING-025", qty: 0.03, unit: "kg" }], steps: ["Toast Arborio in brown butter 2m.", "Ladle hot mushroom stock gradually for 16m.", "Fold parmesan & truffle paste off heat."], platingNotes: "Shave fresh black truffle tableside.", updatedAt: "2026-10-18" },
  { productId: "P010", items: [{ ingredientId: "ING-003", qty: 0.2, unit: "kg" }, { ingredientId: "ING-002", qty: 0.12, unit: "kg" }, { ingredientId: "ING-018", qty: 0.15, unit: "L" }, { ingredientId: "ING-020", qty: 0.04, unit: "L" }], steps: ["Sear chicken & pork belly until golden.", "Simmer in soy-vinegar & garlic 25m.", "Finish with coconut cream until thick."], platingNotes: "Garnish with crisp garlic chips & scallion.", updatedAt: "2026-09-30" },
  { productId: "P013", items: [{ ingredientId: "ING-004", qty: 0.35, unit: "kg" }, { ingredientId: "ING-019", qty: 0.08, unit: "kg" }, { ingredientId: "ING-013", qty: 0.1, unit: "kg" }, { ingredientId: "ING-022", qty: 0.03, unit: "kg" }], steps: ["Braise oxtail 3h until fork-tender.", "Whisk roasted peanut paste into annatto stock.", "Blanch pechay, eggplant & string beans."], platingNotes: "Serve with sautéed bagoong on the side.", updatedAt: "2026-11-21" },
  { productId: "P030", items: [{ ingredientId: "ING-026", qty: 0.12, unit: "kg" }, { ingredientId: "ING-015", qty: 0.08, unit: "kg" }, { ingredientId: "ING-027", qty: 2, unit: "pc" }], steps: ["Whip cream cheese, ube halaya & duck eggs.", "Bake at 230°C for 24m until blistered top.", "Chill 4h before slicing."], platingNotes: "Dust gold leaf & serve with coconut cream.", updatedAt: "2026-08-12" },
];
export const SEED_SUPPLIERS: Supplier[] = [
  { id: "SUP-01", name: "Kobe Prime Imports", contact: "Kenji Sato", phone: "0917-550-1122", category: "Wagyu & Lamb", leadDays: 3 },
  { id: "SUP-02", name: "Batangas Farms", contact: "Lito Mendoza", phone: "0918-440-8811", category: "Heritage Pork & Produce", leadDays: 1 },
  { id: "SUP-03", name: "Navotas Seafood Co.", contact: "Marites Dy", phone: "0917-990-3321", category: "Live Seafood", leadDays: 1 },
  { id: "SUP-04", name: "Euro Pantry PH", contact: "Claire Laurent", phone: "0917-312-7744", category: "Truffle, Rice & Cheese", leadDays: 2 },
  { id: "SUP-05", name: "Benguet Greens", contact: "Jun Baldo", phone: "0919-201-5500", category: "Highland Vegetables", leadDays: 1 },
];
export const SEED_POS: PurchaseOrder[] = Array.from({ length: 320 }, (_, i) => {
  const r = rng(700 + i);
  const ing = SEED_INGREDIENTS[i % SEED_INGREDIENTS.length];
  const qty = 5 + Math.floor(r() * 25);
  const d = new Date(TODAY.getTime() - (320 - i) * 3.4 * 86400000);
  const status: PurchaseOrder["status"] = i > 316 ? "Draft" : i > 312 ? "Sent" : i % 29 === 0 ? "Cancelled" : "Received";
  return { id: "PO-" + (4000 + i), supplier: ing.supplier, ingredient: ing.name, qty, unit: ing.unit, totalCost: Math.round(qty * ing.cost), status, date: ymd(d) };
});
export const SEED_WASTAGE: WastageLog[] = Array.from({ length: 18 }, (_, i) => {
  const ing = SEED_INGREDIENTS[(i * 3) % SEED_INGREDIENTS.length];
  const d = new Date(TODAY.getTime() - i * 14 * 86400000);
  return { id: "WST-" + (100 + i), ingredientId: ing.id, name: ing.name, qty: +(0.5 + (i % 3) * 0.4).toFixed(1), unit: ing.unit, reason: ["Spoilage", "Prep trim", "Over-portioning", "Expired"][i % 4], cost: Math.round(ing.cost * 0.8), date: ymd(d) };
});

// ---------- Staff ----------
const ALL: StaffPermissions = { dashboard: true, menu: true, inventory: true, orders: true, customers: true, reservations: true, promotions: true, reports: true, staff: true, settings: true };
const KIT: StaffPermissions = { ...ALL, customers: false, reservations: false, promotions: false, reports: false, staff: false, settings: false, dashboard: false };
const FLR: StaffPermissions = { ...ALL, menu: false, inventory: false, promotions: false, reports: false, staff: false, settings: false, dashboard: false };
export const PERMS: Perm[] = ["dashboard", "menu", "inventory", "orders", "customers", "reservations", "promotions", "reports", "staff", "settings"];
export const ROLE_PERMS = { Administrator: ALL, "Kitchen Staff": KIT, "Floor Service": FLR };
export const SEED_STAFF: StaffMember[] = [
  { id: "ST-01", name: "Selene Arcilla", username: "admin", email: "selene@hungrymoon.ph", phone: "09171110001", role: "Administrator", status: "Active", lastLogin: "2026-12-11 17:02", password: "moonlight", pin: "1111", perms: ALL },
  { id: "ST-02", name: "Chef Ramon Lualhati", username: "kitchen", email: "ramon@hungrymoon.ph", phone: "09171110002", role: "Kitchen Staff", status: "Active", lastLogin: "2026-12-11 15:30", password: "moonlight", pin: "2222", perms: KIT },
  { id: "ST-03", name: "Aurora Pascual", username: "service", email: "aurora@hungrymoon.ph", phone: "09171110003", role: "Floor Service", status: "Active", lastLogin: "2026-12-11 16:45", password: "moonlight", pin: "3333", perms: FLR },
  { id: "ST-04", name: "Dante Mercado", username: "dante.m", email: "dante@hungrymoon.ph", phone: "09171110004", role: "Kitchen Staff", status: "Active", lastLogin: "2026-12-10 22:11", password: "moonlight", pin: "2223", perms: KIT },
  { id: "ST-05", name: "Liwayway Tolentino", username: "liway.t", email: "liway@hungrymoon.ph", phone: "09171110005", role: "Floor Service", status: "Active", lastLogin: "2026-12-11 18:05", password: "moonlight", pin: "3334", perms: FLR },
  { id: "ST-06", name: "Ignacio Belmonte", username: "iggy.b", email: "ignacio@hungrymoon.ph", phone: "09171110006", role: "Floor Service", status: "Inactive", lastLogin: "2026-09-02 21:40", password: "moonlight", pin: "3335", perms: FLR },
  { id: "ST-07", name: "Tala Evangelista", username: "tala.e", email: "tala@hungrymoon.ph", phone: "09171110007", role: "Administrator", status: "Active", lastLogin: "2026-12-09 10:12", password: "moonlight", pin: "1112", perms: ALL },
];

// ---------- Promotions / Gift Cards ----------
export const SEED_PROMOS: Promotion[] = [
  { id: "PR1", title: "Filipino Table Celebration", category: "Cuisine", description: "20% off Filipino plates when your Filipino subtotal reaches ₱200.", discount: "20% off", code: "FILIPINO20", expiry: "2026-12-31", active: true, redemptions: 1284, minSpend: 200 },
  { id: "PR2", title: "New Moon Special", category: "Seasonal", description: "20% off Mains on orders with at least ₱500 in mains.", discount: "20% off", code: "NEWMOON20", expiry: "2026-12-31", active: true, redemptions: 932, minSpend: 500 },
  { id: "PR3", title: "Stardust Member Reward", category: "Loyalty", description: "10% off orders of ₱500+ for members holding 1,000 points or more.", discount: "10% off", code: "STARDUST10", expiry: "2026-12-31", active: true, redemptions: 611, minSpend: 500 },
  { id: "PR4", title: "Full Moon Feast", category: "Event", description: "Complimentary dessert platter for parties of six on full-moon nights.", discount: "Free platter", code: "FULLMOON", expiry: "2026-12-24", active: true, redemptions: 214 },
  { id: "PR5", title: "First Sip Offer", category: "Drinks", description: "A house mocktail on us with your first online order.", discount: "Free drink", code: "FIRSTSIP", expiry: "2026-12-31", active: true, redemptions: 1720 },
  { id: "PR6", title: "Eclipse Loyalty Bonus", category: "Loyalty", description: "Double Stardust points on Tuesday dinners.", discount: "2× points", code: "ECLIPSE2X", expiry: "2026-12-29", active: false, redemptions: 388 },
];
export const SEED_GIFT_CARDS: GiftCard[] = [
  { code: "MOON-GIFT-1000", balance: 1000, initial: 1000, owner: "Luna Dimaculangan", active: true, purchasedAt: "2026-11-18" },
  { code: "MOON-GIFT-2500", balance: 2500, initial: 2500, owner: "Rafael Bautista", active: true, purchasedAt: "2026-12-01" },
];

// ---------- Tables / reservations / waitlist / requests / shifts / cash / audit ----------
export const SEED_TABLES: TableT[] = Array.from({ length: 14 }, (_, i) => {
  const st: TableT["state"][] = ["Seated", "Available", "Ordered", "Reserved", "Bill Requested", "Available", "Food Ready", "Available", "Reserved", "Needs Attention", "Available", "Ordered", "Cleaning", "Seated"];
  const zone = i < 6 ? "Celestial Hall" : i < 10 ? "Lunar Terrace" : "Eclipse Suite";
  const s = st[i];
  const busy = s !== "Available" && s !== "Cleaning";
  return { id: String(i + 1), seats: [2, 4, 4, 6, 2, 4, 2, 4, 2, 4, 6, 8, 10, 12][i], state: s, zone, guest: busy ? `${FIRST[(i * 4) % FIRST.length]} ${LAST[(i * 3) % LAST.length]}` : undefined, server: busy ? SERVERS[i % SERVERS.length] : undefined, seatedAt: busy ? new Date(TODAY.getTime() - (15 + i * 4) * 60000).toISOString() : undefined, request: s === "Reserved" ? "Window seat, birthday candle" : s === "Needs Attention" ? "Extra water & utensils" : undefined };
});
export const OCCASIONS = ["Anniversary", "Birthday", "Business Dinner", "Date Night", "Full Moon Gala", "Private Event", "Catering Inquiry", "Other"];
export const VENUES = [{ name: "Celestial Hall", min: 2, max: 8, note: "Main dining room under the gilded dome" }, { name: "Lunar Terrace", min: 2, max: 4, note: "Open-air terrace with skyline views" }, { name: "Eclipse Suite", min: 6, max: 12, note: "Private room with dedicated server" }];
export const TIMES = ["6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM"];
export const SEED_RESERVATIONS: Reservation[] = Array.from({ length: 32 }, (_, i) => {
  const r = rng(900 + i);
  const d = new Date(TODAY.getTime() + (i - 12) * 86400000 * (r() > .5 ? 1 : 0.5));
  const v = VENUES[i % 3];
  const status: Reservation["status"] = d < TODAY ? (r() > 0.12 ? "Completed" : r() > 0.5 ? "No-Show" : "Cancelled") : ymd(d) === ymd(TODAY) ? (r() > .5 ? "Seated" : "Confirmed") : r() > 0.35 ? "Confirmed" : "Pending";
  const name = `${FIRST[(i * 5 + 1) % FIRST.length]} ${LAST[(i * 2) % LAST.length]}`;
  return { id: "RSV-" + (5200 + i), date: ymd(d), time: TIMES[i % TIMES.length], guests: v.min + Math.floor(r() * (v.max - v.min)), occasion: OCCASIONS[i % OCCASIONS.length], venue: v.name, name, email: name.toLowerCase().replace(/ /g, ".") + "@mail.ph", phone: "0917" + (1000000 + i * 7311), requests: ["Vegetarian options for two", "Cake service at 8 PM", "Wheelchair access", "Quiet corner", "Gold balloons"][i % 5], message: "Looking forward to it.", status, table: status !== "Pending" ? String(1 + (i % 14)) : undefined, customerId: i % 7 === 0 ? ME.id : undefined };
});
export const SEED_WAITLIST: WaitlistEntry[] = [
  { id: "WL-01", name: "Gabriel Aquino", phone: "0917-882-1190", guests: 4, quotedMin: 20, status: "Waiting", createdAt: new Date(TODAY.getTime() - 12 * 60000).toISOString(), note: "Prefers Terrace" },
  { id: "WL-02", name: "Margaux Tan", phone: "0918-445-7721", guests: 2, quotedMin: 10, status: "Notified", createdAt: new Date(TODAY.getTime() - 18 * 60000).toISOString() },
  { id: "WL-03", name: "Diego Salazar", phone: "0917-220-4488", guests: 6, quotedMin: 35, status: "Waiting", createdAt: new Date(TODAY.getTime() - 5 * 60000).toISOString() },
];
export const SEED_SERVICE_REQUESTS: ServiceRequest[] = [
  { id: "SR-101", tableId: "10", type: "Water & Cutlery", note: "2 extra glasses + forks", status: "Open", createdAt: new Date(TODAY.getTime() - 3 * 60000).toISOString() },
  { id: "SR-102", tableId: "5", type: "Request Bill", note: "Split by 2 cards", status: "Open", createdAt: new Date(TODAY.getTime() - 6 * 60000).toISOString() },
  { id: "SR-103", tableId: "7", type: "Food Ready", note: "Celestial Sea Bass at Expo", status: "Acknowledged", createdAt: new Date(TODAY.getTime() - 9 * 60000).toISOString(), ackAt: new Date(TODAY.getTime() - 7 * 60000).toISOString(), by: "Aurora Pascual" },
];
export const SEED_TICKETS: Ticket[] = [
  { id: "T-881", customer: "Bianca Cruz", channel: "Live Chat", subject: "Delivery running late", status: "Open", at: "2026-12-11 19:12" },
  { id: "T-879", customer: "Joaquin Lim", channel: "Email", subject: "Refund for missing Leche Flan", status: "In Progress", at: "2026-12-11 14:03" },
  { id: "T-874", customer: "Celine Ramos", channel: "Phone", subject: "Private dining inquiry", status: "Resolved", at: "2026-12-10 11:20" },
  { id: "T-870", customer: "Enzo Navarro", channel: "Email", subject: "Stardust points not credited", status: "Resolved", at: "2026-12-09 16:44" },
  { id: "T-866", customer: "Mika Domingo", channel: "Live Chat", subject: "Allergen information for Kare-Kare", status: "Open", at: "2026-12-09 12:30" },
];
export const SEED_SHIFTS: ShiftEntry[] = [
  { id: "SH-1", staffId: "ST-01", name: "Selene Arcilla", role: "Administrator", date: ymd(TODAY), start: "10:00", end: "22:00", clockedIn: "10:02", sales: 0, tips: 0 },
  { id: "SH-2", staffId: "ST-02", name: "Chef Ramon Lualhati", role: "Kitchen Staff", date: ymd(TODAY), start: "14:00", end: "23:00", clockedIn: "13:55", sales: 0, tips: 1250 },
  { id: "SH-3", staffId: "ST-03", name: "Aurora Pascual", role: "Floor Service", date: ymd(TODAY), start: "15:00", end: "23:30", clockedIn: "14:58", sales: 28450, tips: 1840 },
  { id: "SH-4", staffId: "ST-05", name: "Liwayway Tolentino", role: "Floor Service", date: ymd(TODAY), start: "16:00", end: "00:00", clockedIn: "16:01", sales: 19320, tips: 1210 },
];
export const SEED_CASH_SESSION: CashSession = { id: "CD-20261211", openedAt: "2026-12-11 10:00", openedBy: "Aurora Pascual", openingFloat: 8000, cashSales: 14680, cashOut: 1200, status: "Open" };
export const SEED_AUDIT: AuditEntry[] = [
  { id: "AUD-1", at: "2026-12-11 19:36", actor: "Chef Ramon", action: "Bumped HM-1034", target: "Order HM-1034" },
  { id: "AUD-2", at: "2026-12-11 18:52", actor: "Chef Ramon", action: "Marked 86'd", target: "Seafood Kare-Kare" },
  { id: "AUD-3", at: "2026-12-11 17:15", actor: "Selene Arcilla", action: "Approved PO-4315", target: "Kobe Prime Imports" },
  { id: "AUD-4", at: "2026-12-10 21:40", actor: "Selene Arcilla", action: "Refund issued", target: "Order HM-1004" },
];
export const SEED_CHAT: ChatMsg[] = [
  { id: "CH-1", from: "Kitchen", sender: "Chef Ramon", text: "Sea Bass plating takes 18 min tonight — please inform Table 7.", at: "19:22" },
  { id: "CH-2", from: "Service", sender: "Aurora", text: "Copy Chef, Table 5 asked for bill split by card.", at: "19:26" },
];
export const SEED_ALERTS: SystemAlert[] = [
  { id: "ALT-1", from: "Kitchen", sender: "Chef Ramon", targets: ["Admin", "Service"], severity: "Warning", title: "Oxtail & Lobster Running Low", message: "Only 4 portions left — please inform guests before ordering Kare-Kare.", at: "19:15", dismissedBy: [] },
  { id: "ALT-2", from: "Admin", sender: "Selene Arcilla", targets: ["Admin", "Kitchen", "Service", "Customer"], severity: "Info", title: "New Moon 20% Mains Active", message: "Expect higher dinner volume until 10:30 PM.", at: "18:30", dismissedBy: [] },
];
export const SEED_DMS: DirectMessage[] = [
  { id: "DM-1", channel: "customer-admin", from: "Customer", sender: "Luna Dimaculangan", customerId: "C-1001", text: "Hi! Can I request a quiet corner table for my anniversary reservation tonight?", at: "18:42" },
  { id: "DM-2", channel: "customer-admin", from: "Admin", sender: "Selene Arcilla", senderRole: "Administrator", customerId: "C-1001", text: "Of course Luna! We noted Table 8 on the Lunar Terrace for you.", at: "18:44" },
  { id: "DM-3", channel: "customer-admin", from: "Customer", sender: "Marco Reyes", customerId: "C-1002", text: "Is my delivery order HM-1029 already on the way?", at: "19:10" },
  { id: "DM-4", channel: "kitchen-group", from: "Kitchen", sender: "Chef Ramon Lualhati", senderRole: "Kitchen Staff", text: "Urgent: check Oxtail par and prep 12 portions for dinner.", at: "19:05" },
  { id: "DM-5", channel: "kitchen-group", from: "Kitchen", sender: "Dante Mercado", senderRole: "Kitchen Staff", text: "Copy Chef, broth simmering now.", at: "19:07" },
  { id: "DM-6", channel: "kitchen-group", from: "Admin", sender: "Selene Arcilla", senderRole: "Administrator", text: "Euro Pantry delivery arrives 7 AM tomorrow.", at: "19:08" },
  { id: "DM-7", channel: "service-group", from: "Service", sender: "Aurora Pascual", senderRole: "Floor Service", text: "Table 12 VIP party arrived early, seated now.", at: "19:18" },
  { id: "DM-8", channel: "service-group", from: "Service", sender: "Liwayway Tolentino", senderRole: "Floor Service", text: "Table 5 requested split card bill.", at: "19:21" },
  { id: "DM-9", channel: "kitchen-service", from: "Kitchen", sender: "Chef Ramon Lualhati", senderRole: "Kitchen Staff", text: "Runner needed at Expo for Table 7.", at: "19:22" },
];

// ---------- 3-year daily dataset (Dec 2023 – Dec 2026, ~80k+ orders) ----------
export const DAILY: DayStat[] = (() => {
  const out: DayStat[] = [];
  const start = new Date(2023, 11, 12);
  const r = rng(2024);
  for (let d = new Date(start); d <= TODAY; d.setDate(d.getDate() + 1)) {
    const age = (d.getTime() - start.getTime()) / (365 * 86400000);
    const dow = d.getDay();
    const wk = [1.05, 0.72, 0.78, 0.84, 0.95, 1.32, 1.38][dow];
    const m = d.getMonth();
    const season = m === 11 ? 1.35 : m === 1 ? 1.12 : m === 4 ? 1.08 : m === 7 ? 0.9 : 1;
    const growth = age < 1 ? 1 : age < 2 ? 1.15 : 1.25;
    const orders = Math.round(60 * growth * wk * season * (0.85 + r() * 0.3));
    const aov = 1180 + age * 105 + r() * 150;
    const rev = Math.round(orders * aov);
    const split = (keys: string[], w: number[]) => { const tot = w.reduce((a, b) => a + b, 0); const o: Record<string, number> = {}; keys.forEach((k, i) => (o[k] = Math.round(rev * (w[i] * (0.85 + r() * 0.3)) / tot))); return o; };
    out.push({
      d: ymd(d), rev, orders,
      newCustomers: Math.max(1, Math.round(3 + age * 2.2 + r() * 3)),
      refunds: r() > 0.72 ? Math.round(aov * (1 + Math.floor(r() * 2))) : 0,
      voids: r() > 0.6 ? 1 + Math.floor(r() * 3) : 0,
      avgPrepMin: +(14 + wk * 2 + r() * 3).toFixed(1),
      foodCostPct: +(29.5 + age * 1.4 + r() * 1.8).toFixed(1),
      tips: Math.round(rev * (0.03 + r() * 0.02)),
      cat: split(CATEGORIES, [34, 30, 14, 10, 12]) as DayStat["cat"],
      type: split(["Dine-In", "Pickup", "Take-Out", "Delivery"], [46 - age * 3, 16, 12, 26 + age * 3]) as DayStat["type"],
    });
  }
  return out;
})();
export const HOURS = ["11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p", "10p"];
export function hourly(d: string, total: number) {
  const w = [5, 9, 8, 4, 3, 3, 6, 12, 16, 15, 11, 8], r = rng(hashStr(d));
  const ww = w.map((x) => x * (0.8 + r() * 0.4)), s = ww.reduce((a, b) => a + b, 0);
  return ww.map((x) => Math.round((x / s) * total));
}
export function topProductsFor(key: string, rev: number, products: MenuItem[], n = 6) {
  const r = rng(hashStr(key));
  return products.map((p) => ({ p, w: (p.bestseller ? 2.2 : p.chefPick ? 1.6 : 1) * (0.5 + r()) })).sort((a, b) => b.w - a.w).slice(0, n).map((x, i) => {
    const units = Math.max(1, Math.round((rev / 1200) * (0.16 - i * 0.018)));
    return { name: x.p.name, category: x.p.category, units, rev: units * x.p.price, cost: units * x.p.cost };
  });
}
