/* ==========================================================================
   Market Master — Verified Question Bank & Basket Utilities
   36 original questions (12 Easy, 12 Medium, 12 Hard) across 5 challenge types:
   A: Discount Detective   (numeric final price)
   B: Best Deal            (unit price comparison)
   C: Budget Planner       (interactive shopping basket + required list)
   D: Quick Calculator     (mental maths, change, percentages, tax/GST)
   E: Smart Shopper        (real-life scenario comparison & optimisation)
   All prices are in Indian Rupees (₹). Zero external APIs.
   ========================================================================== */

export const MARKET_MASTER_CONFIG = {
  gameId: 'market-master',
  title: 'Market Master',
  subtitle: 'Practical Maths & Smart Budgeting',
  difficulties: {
    easy: {
      id: 'easy',
      label: 'Easy',
      budget: 1200,
      timeSeconds: 420,
      estTime: '5–7 min',
      description: 'Direct 10–20% discounts, 2-option comparisons, simple change & 2-item baskets.',
    },
    medium: {
      id: 'medium',
      label: 'Medium',
      budget: 2000,
      timeSeconds: 540,
      estTime: '7–9 min',
      description: '15–35% discounts, 3-option unit prices, multi-item baskets & percentage maths.',
    },
    hard: {
      id: 'hard',
      label: 'Hard',
      budget: 3500,
      timeSeconds: 660,
      estTime: '9–11 min',
      description: 'Combined discounts, GST/tax-inclusive & exclusive pricing, and optimal basket planning.',
    },
  },
};

export const CHALLENGE_TYPE_META = {
  discount: { code: 'A', label: 'Discount Detective', color: 'coral' },
  bestDeal: { code: 'B', label: 'Best Deal', color: 'sky' },
  budget: { code: 'C', label: 'Budget Planner', color: 'mint' },
  calculator: { code: 'D', label: 'Quick Calculator', color: 'yellow' },
  smartShopper: { code: 'E', label: 'Smart Shopper', color: 'mint' },
};

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return `₹${INR_FORMATTER.format(num)}`;
}

/* ==========================================================================
   36 ORIGINAL VERIFIED QUESTIONS (12 per difficulty)
   ========================================================================== */

export const QUESTIONS = [
  /* ------------------------------------------------------------------------
     EASY (12 Questions: 3 A, 2 B, 2 C, 3 D, 2 E)
     ------------------------------------------------------------------------ */
  {
    id: 'e1',
    difficulty: 'easy',
    type: 'discount',
    prompt: 'What is the final price of the Backpack after the discount?',
    featuredProduct: { name: 'Backpack', icon: 'backpack', price: 1200, discountPct: 20 },
    shelfShowcase: [
      { name: 'Backpack', icon: 'backpack', price: 1200, discountPct: 20 },
      { name: 'Shoes', icon: 'shoes', price: 2000, discountPct: 25 },
      { name: 'Notebook Set', icon: 'notebook', price: 300, discountPct: 10 },
    ],
    answer: 960,
    hint: '20% of ₹1,200 is ₹240. Subtract ₹240 from ₹1,200.',
    explanation: '20% of ₹1,200 = ₹240 off. ₹1,200 − ₹240 = ₹960.',
  },
  {
    id: 'e2',
    difficulty: 'easy',
    type: 'discount',
    prompt: 'A Water Bottle costs ₹500 with 10% off. How much will you pay?',
    featuredProduct: { name: 'Water Bottle', icon: 'bottle', price: 500, discountPct: 10 },
    answer: 450,
    hint: 'To find 10%, divide ₹500 by 10.',
    explanation: '10% of ₹500 = ₹50 off. ₹500 − ₹50 = ₹450.',
  },
  {
    id: 'e3',
    difficulty: 'easy',
    type: 'discount',
    prompt: 'You spot a Notebook Set marked ₹300 with 10% off. What is its sale price?',
    featuredProduct: { name: 'Notebook Set', icon: 'notebook', price: 300, discountPct: 10 },
    answer: 270,
    hint: '10% of ₹300 is ₹30.',
    explanation: '10% of ₹300 = ₹30 off. ₹300 − ₹30 = ₹270.',
  },
  {
    id: 'e4',
    difficulty: 'easy',
    type: 'bestDeal',
    prompt: 'Which pack of Apples gives you the best value for money (lowest price per kg)?',
    options: [
      { id: 'a', label: 'Small Bag — 2 kg', icon: 'apple', price: 180, qty: 2, unit: 'kg', unitPrice: 90 },
      { id: 'b', label: 'Family Bag — 5 kg', icon: 'apple', price: 400, qty: 5, unit: 'kg', unitPrice: 80 },
    ],
    answerId: 'b',
    hint: 'Divide each price by its weight in kg to compare per-kg cost.',
    explanation: '2 kg at ₹180 = ₹90/kg. 5 kg at ₹400 = ₹80/kg. The Family Bag saves ₹10 per kg.',
  },
  {
    id: 'e5',
    difficulty: 'easy',
    type: 'bestDeal',
    prompt: 'Which Milk Pack offers the lowest price per litre?',
    options: [
      { id: 'a', label: 'Single Carton — 1 L', icon: 'milk', price: 65, qty: 1, unit: 'L', unitPrice: 65 },
      { id: 'b', label: 'Twin Pack — 2 L', icon: 'milk', price: 120, qty: 2, unit: 'L', unitPrice: 60 },
    ],
    answerId: 'b',
    hint: 'Compare the cost of 1 L inside each option.',
    explanation: 'Single Carton = ₹65/L. Twin Pack = ₹120 ÷ 2 = ₹60/L — ₹5 cheaper per litre.',
  },
  {
    id: 'e6',
    difficulty: 'easy',
    type: 'calculator',
    prompt: 'You buy groceries worth ₹785 and hand the cashier ₹1,000. How much change should you receive?',
    answer: 215,
    hint: 'Count up from ₹785 to ₹800 (₹15), then ₹800 to ₹1,000 (₹200).',
    explanation: '₹1,000 − ₹785 = ₹215.',
  },
  {
    id: 'e7',
    difficulty: 'easy',
    type: 'calculator',
    prompt: 'You buy 3 Pens at ₹25 each and 1 Ruler for ₹40. What is your total bill?',
    answer: 115,
    hint: 'Multiply 3 × ₹25 first, then add ₹40.',
    explanation: '(3 × ₹25) + ₹40 = ₹75 + ₹40 = ₹115.',
  },
  {
    id: 'e8',
    difficulty: 'easy',
    type: 'calculator',
    prompt: 'A Juice Pack costs ₹90. How much do 4 Juice Packs cost?',
    answer: 360,
    hint: '9 × 4 = 36, then add the zero.',
    explanation: '4 × ₹90 = ₹360.',
  },
  {
    id: 'e9',
    difficulty: 'easy',
    type: 'budget',
    prompt: 'Fill your basket with the required school items without going over your ₹1,200 budget!',
    budget: 1200,
    requirements: [
      { category: 'backpack', label: 'Backpack', qty: 1 },
      { category: 'notebook', label: 'Notebook', qty: 2 },
    ],
    products: [
      { id: 'eb1', name: 'Canvas Backpack', category: 'backpack', icon: 'backpack', price: 780 },
      { id: 'eb2', name: 'Deluxe Backpack', category: 'backpack', icon: 'backpack', price: 1080 },
      { id: 'eb3', name: 'Plain Notebook', category: 'notebook', icon: 'notebook', price: 140 },
      { id: 'eb4', name: 'Hardcover Notebook', category: 'notebook', icon: 'notebook', price: 240 },
    ],
    optimalTotal: 1060,
    hint: 'Pick the Canvas Backpack (₹780) and 2 Plain Notebooks (₹280) to stay comfortably under ₹1,200.',
    explanation: 'Canvas Backpack (₹780) + 2 × Plain Notebook (₹280) = ₹1,060, leaving ₹140 under your ₹1,200 budget.',
  },
  {
    id: 'e10',
    difficulty: 'easy',
    type: 'budget',
    prompt: 'Buy the snacks for a picnic without exceeding ₹500.',
    budget: 500,
    requirements: [
      { category: 'juice', label: 'Juice Pack', qty: 2 },
      { category: 'bread', label: 'Bread Loaf', qty: 1 },
      { category: 'apple', label: 'Apple Bag', qty: 1 },
    ],
    products: [
      { id: 'eb5', name: 'Mango Juice', category: 'juice', icon: 'juice', price: 85 },
      { id: 'eb6', name: 'Imported Berry Juice', category: 'juice', icon: 'juice', price: 160 },
      { id: 'eb7', name: 'Whole Wheat Bread', category: 'bread', icon: 'bread', price: 65 },
      { id: 'eb8', name: 'Fresh Apples (1 kg)', category: 'apple', icon: 'apple', price: 150 },
      { id: 'eb9', name: 'Organic Apples (1 kg)', category: 'apple', icon: 'apple', price: 260 },
    ],
    optimalTotal: 385,
    hint: 'Two Mango Juices (₹170) + Wheat Bread (₹65) + Fresh Apples (₹150) keeps you well inside ₹500.',
    explanation: '2 × ₹85 + ₹65 + ₹150 = ₹385, saving ₹115 from your ₹500 budget.',
  },
  {
    id: 'e11',
    difficulty: 'easy',
    type: 'smartShopper',
    prompt: 'You have ₹1,000 and need 1 Lunchbox, 1 Bottle, and 1 Pen Set. Which option fits your needs and stays in budget?',
    budget: 1000,
    options: [
      { id: 'a', label: 'Premium Steel Lunchbox only', detail: '₹920 · Missing Bottle & Pen Set', icon: 'lunchbox', total: 920 },
      { id: 'b', label: 'Smart Student Combo', detail: 'Lunchbox ₹420 + Bottle ₹290 + Pen Set ₹180', icon: 'bag', total: 890 },
      { id: 'c', label: 'Deluxe Travel Set', detail: 'Lunchbox ₹560 + Bottle ₹390 + Pen Set ₹180', icon: 'bag', total: 1130 },
    ],
    answerId: 'b',
    hint: 'Check BOTH rules: must include all 3 items AND cost ₹1,000 or less.',
    explanation: 'Smart Student Combo totals ₹890 (₹420 + ₹290 + ₹180), meets all 3 requirements, and leaves ₹110 remaining.',
  },
  {
    id: 'e12',
    difficulty: 'easy',
    type: 'smartShopper',
    prompt: 'You need 4 notebooks for school and have ₹300. Which offer is smartest?',
    budget: 300,
    options: [
      { id: 'a', label: 'Buy 4 single notebooks', detail: '₹80 each (Total: ₹320)', icon: 'notebook', total: 320 },
      { id: 'b', label: 'Bundle Pack of 4 notebooks', detail: '₹260 flat', icon: 'notebook', total: 260 },
    ],
    answerId: 'b',
    hint: 'Compare ₹260 against 4 × ₹80.',
    explanation: 'Buying singles costs ₹320 (₹20 over budget). The Bundle Pack costs ₹260 — saving ₹60 and staying under ₹300.',
  },

  /* ------------------------------------------------------------------------
     MEDIUM (12 Questions: 3 A, 2 B, 2 C, 3 D, 2 E)
     ------------------------------------------------------------------------ */
  {
    id: 'm1',
    difficulty: 'medium',
    type: 'discount',
    prompt: 'Running Shoes cost ₹2,400 with a 25% festival discount. What is the final price?',
    featuredProduct: { name: 'Running Shoes', icon: 'shoes', price: 2400, discountPct: 25 },
    answer: 1800,
    hint: '25% is one quarter (÷ 4). Subtract one quarter of ₹2,400.',
    explanation: '25% of ₹2,400 = ₹600 off. ₹2,400 − ₹600 = ₹1,800.',
  },
  {
    id: 'm2',
    difficulty: 'medium',
    type: 'discount',
    prompt: 'A Desk Lamp is listed at ₹1,600 with 15% off. Calculate the final price.',
    featuredProduct: { name: 'Desk Lamp', icon: 'lamp', price: 1600, discountPct: 15 },
    answer: 1360,
    hint: 'Find 10% (₹160) + 5% (₹80) = ₹240 discount.',
    explanation: '15% of ₹1,600 = ₹240 off. ₹1,600 − ₹240 = ₹1,360.',
  },
  {
    id: 'm3',
    difficulty: 'medium',
    type: 'discount',
    prompt: 'Headphones cost ₹1,800 with 35% off during clearance. How much do they cost after the discount?',
    featuredProduct: { name: 'Headphones', icon: 'headphones', price: 1800, discountPct: 35 },
    answer: 1170,
    hint: '30% is ₹540 and 5% is ₹90. Total discount = ₹630.',
    explanation: '35% of ₹1,800 = ₹630 off. ₹1,800 − ₹630 = ₹1,170.',
  },
  {
    id: 'm4',
    difficulty: 'medium',
    type: 'bestDeal',
    prompt: 'Which Rice Bag gives the lowest cost per kilogram?',
    options: [
      { id: 'a', label: 'Small — 2 kg', icon: 'rice', price: 170, qty: 2, unit: 'kg', unitPrice: 85 },
      { id: 'b', label: 'Medium — 5 kg', icon: 'rice', price: 390, qty: 5, unit: 'kg', unitPrice: 78 },
      { id: 'c', label: 'Large — 10 kg', icon: 'rice', price: 760, qty: 10, unit: 'kg', unitPrice: 76 },
    ],
    answerId: 'c',
    hint: 'Calculate price ÷ weight (kg) for all three bags.',
    explanation: '2 kg = ₹85/kg · 5 kg = ₹78/kg · 10 kg = ₹76/kg. The 10 kg bag is the best value.',
  },
  {
    id: 'm5',
    difficulty: 'medium',
    type: 'bestDeal',
    prompt: 'Which Cereal Box gives the best value per 100 g?',
    options: [
      { id: 'a', label: '250 g Box', icon: 'cereal', price: 150, qty: 2.5, unit: '100g', unitPrice: 60 },
      { id: 'b', label: '500 g Box', icon: 'cereal', price: 275, qty: 5, unit: '100g', unitPrice: 55 },
      { id: 'c', label: '1 kg (1000 g) Box', icon: 'cereal', price: 580, qty: 10, unit: '100g', unitPrice: 58 },
    ],
    answerId: 'b',
    hint: 'Bigger isn’t always cheapest! Divide price by how many 100 g servings each box has.',
    explanation: '250 g = ₹60/100 g · 500 g = ₹55/100 g · 1000 g = ₹58/100 g. The 500 g box actually wins!',
  },
  {
    id: 'm6',
    difficulty: 'medium',
    type: 'calculator',
    prompt: 'You buy a Jacket for ₹1,250, a Cap for ₹275, and Socks for ₹165. What is your total bill?',
    answer: 1690,
    hint: 'Add ₹275 + ₹165 first (₹440), then add ₹1,250.',
    explanation: '₹1,250 + ₹275 + ₹165 = ₹1,690.',
  },
  {
    id: 'm7',
    difficulty: 'medium',
    type: 'calculator',
    prompt: 'A book bundle costs ₹640 and you get ₹128 cashback (discount). What percentage discount did you receive?',
    answer: 20,
    hint: 'Divide ₹128 by ₹640 and multiply by 100.',
    explanation: '(128 ÷ 640) × 100 = 20%.',
  },
  {
    id: 'm8',
    difficulty: 'medium',
    type: 'calculator',
    prompt: 'You buy 6 Honey Jars at ₹145 each and pay with ₹1,000. How much change do you get back?',
    answer: 130,
    hint: '6 × ₹145 = (6 × 100) + (6 × 45) = ₹870.',
    explanation: '6 × ₹145 = ₹870. ₹1,000 − ₹870 = ₹130 change.',
  },
  {
    id: 'm9',
    difficulty: 'medium',
    type: 'budget',
    prompt: 'Pack for a weekend trip! Buy the required items without exceeding ₹1,500.',
    budget: 1500,
    requirements: [
      { category: 'backpack', label: 'Backpack', qty: 1 },
      { category: 'notebook', label: 'Notebook', qty: 2 },
      { category: 'bottle', label: 'Water Bottle', qty: 1 },
    ],
    products: [
      { id: 'mb1', name: 'Trail Backpack', category: 'backpack', icon: 'backpack', price: 850 },
      { id: 'mb2', name: 'Pro Trek Backpack', category: 'backpack', icon: 'backpack', price: 1180 },
      { id: 'mb3', name: 'Pocket Notebook', category: 'notebook', icon: 'notebook', price: 110 },
      { id: 'mb4', name: 'Leather Journal', category: 'notebook', icon: 'notebook', price: 290 },
      { id: 'mb5', name: 'Steel Bottle', category: 'bottle', icon: 'bottle', price: 360 },
      { id: 'mb6', name: 'Insulated Thermos', category: 'bottle', icon: 'thermos', price: 540 },
    ],
    optimalTotal: 1430,
    hint: 'Combine Trail Backpack (₹850), 2 Pocket Notebooks (₹220), and Steel Bottle (₹360).',
    explanation: '₹850 + ₹220 + ₹360 = ₹1,430, fitting neatly under your ₹1,500 budget with ₹70 left.',
  },
  {
    id: 'm10',
    difficulty: 'medium',
    type: 'budget',
    prompt: 'Restock the kitchen pantry for under ₹2,000 — watch discounted price tags carefully!',
    budget: 2000,
    requirements: [
      { category: 'rice', label: 'Rice Bag', qty: 1 },
      { category: 'oil', label: 'Olive Oil', qty: 1 },
      { category: 'tea', label: 'Tea Tin', qty: 2 },
    ],
    products: [
      { id: 'mb7', name: 'Basmati Rice (5 kg)', category: 'rice', icon: 'rice', price: 540, originalPrice: 600, discountPct: 10 },
      { id: 'mb8', name: 'Classic Rice (5 kg)', category: 'rice', icon: 'rice', price: 680 },
      { id: 'mb9', name: 'Cold-Pressed Olive Oil', category: 'oil', icon: 'oil', price: 760, originalPrice: 950, discountPct: 20 },
      { id: 'mb10', name: 'Imported Reserve Oil', category: 'oil', icon: 'oil', price: 1050 },
      { id: 'mb11', name: 'Assam Tea Tin', category: 'tea', icon: 'tea', price: 320 },
      { id: 'mb12', name: 'Artisan Matcha Tin', category: 'tea', icon: 'tea', price: 490 },
    ],
    optimalTotal: 1940,
    hint: 'Grab the discounted Basmati Rice (₹540), discounted Olive Oil (₹760), and 2 Assam Tea Tins (₹640).',
    explanation: '₹540 + ₹760 + (2 × ₹320) = ₹1,940 — ₹60 under your ₹2,000 budget!',
  },
  {
    id: 'm11',
    difficulty: 'medium',
    type: 'smartShopper',
    prompt: 'You have ₹1,800 to buy gifts for 3 friends. Every friend must receive 1 useful gift. Which choice gives the best plan?',
    budget: 1800,
    options: [
      { id: 'a', label: '1 Premium Speaker', detail: '₹1,750 · Only covers 1 friend', icon: 'headphones', total: 1750 },
      { id: 'b', label: '3 Desk Organiser Sets', detail: '₹560 each (Total: ₹1,680) · Covers all 3', icon: 'lamp', total: 1680 },
      { id: 'c', label: '3 Luxury Thermos Flasks', detail: '₹680 each (Total: ₹2,040) · Over budget', icon: 'thermos', total: 2040 },
    ],
    answerId: 'b',
    hint: 'Check both constraints: all 3 friends covered AND total ≤ ₹1,800.',
    explanation: '3 Desk Organiser Sets cost ₹1,680 — within ₹1,800 and enough for every friend, leaving ₹120 left.',
  },
  {
    id: 'm12',
    difficulty: 'medium',
    type: 'smartShopper',
    prompt: 'A store offers two promotions on a ₹1,500 purchase. Which coupon saves you MORE money?',
    budget: 1500,
    options: [
      { id: 'a', label: 'Flat ₹250 Off Coupon', detail: 'Final price: ₹1,250', icon: 'tag', total: 1250 },
      { id: 'b', label: '20% Off Coupon', detail: '20% of ₹1,500 = ₹300 off · Final price: ₹1,200', icon: 'tag', total: 1200 },
      { id: 'c', label: '15% Off Coupon', detail: '15% of ₹1,500 = ₹225 off · Final price: ₹1,275', icon: 'tag', total: 1275 },
    ],
    answerId: 'b',
    hint: 'Convert each percentage discount into rupees out of ₹1,500.',
    explanation: '20% of ₹1,500 is ₹300 off (final ₹1,200), beating both ₹250 flat off and 15% off (₹225).',
  },

  /* ------------------------------------------------------------------------
     HARD (12 Questions: 3 A, 2 B, 2 C, 3 D, 2 E)
     ------------------------------------------------------------------------ */
  {
    id: 'h1',
    difficulty: 'hard',
    type: 'discount',
    prompt: 'A Backpack is marked ₹2,000. It gets 20% off, followed by an EXTRA 10% member discount on the reduced price. What is the final price?',
    featuredProduct: { name: 'Backpack', icon: 'backpack', price: 2000, discountPct: 20, extraDiscountPct: 10 },
    answer: 1440,
    hint: 'Apply discounts one step at a time: first ₹2,000 − 20% = ₹1,600, then take 10% off ₹1,600.',
    explanation: 'After 20% off: ₹1,600. After extra 10% off ₹1,600 (−₹160): ₹1,440. (Note: NOT 30% off = ₹1,400!)',
  },
  {
    id: 'h2',
    difficulty: 'hard',
    type: 'discount',
    prompt: 'Headphones cost ₹3,000 before tax. You get 20% off first, then 10% GST is added to the discounted price. What is the final bill?',
    featuredProduct: { name: 'Headphones', icon: 'headphones', price: 3000, discountPct: 20, taxPct: 10 },
    answer: 2640,
    hint: 'Discount first: ₹3,000 × 0.8 = ₹2,400. Now add 10% GST to ₹2,400.',
    explanation: 'After 20% off = ₹2,400. Add 10% GST (₹240) = ₹2,640.',
  },
  {
    id: 'h3',
    difficulty: 'hard',
    type: 'discount',
    prompt: 'A Winter Umbrella Set is ₹2,500 with 30% off, plus an extra ₹150 festival coupon. What do you pay?',
    featuredProduct: { name: 'Umbrella Set', icon: 'umbrella', price: 2500, discountPct: 30, flatCoupon: 150 },
    answer: 1600,
    hint: '30% of ₹2,500 is ₹750. Subtract ₹750, then subtract the ₹150 coupon.',
    explanation: '₹2,500 − ₹750 (30%) = ₹1,750. ₹1,750 − ₹150 coupon = ₹1,600.',
  },
  {
    id: 'h4',
    difficulty: 'hard',
    type: 'bestDeal',
    prompt: 'Comparing effective unit prices AFTER discounts, which Olive Oil bottle is the best value per litre?',
    options: [
      { id: 'a', label: '500 ml (₹500, 10% off)', icon: 'oil', price: 450, qty: 0.5, unit: 'L', unitPrice: 900 },
      { id: 'b', label: '1 L (₹880, no discount)', icon: 'oil', price: 880, qty: 1, unit: 'L', unitPrice: 880 },
      { id: 'c', label: '2 L (₹2,000, 15% off)', icon: 'oil', price: 1700, qty: 2, unit: 'L', unitPrice: 850 },
    ],
    answerId: 'c',
    hint: 'First compute each final discounted price, then divide by litres.',
    explanation: '500 ml: ₹450 ÷ 0.5 L = ₹900/L · 1 L: ₹880/L · 2 L: ₹1,700 ÷ 2 L = ₹850/L. The 2 L pack wins!',
  },
  {
    id: 'h5',
    difficulty: 'hard',
    type: 'bestDeal',
    prompt: 'A Soap Brand has 3 promos. Which offers the lowest price per bar?',
    options: [
      { id: 'a', label: 'Pack of 3 — ₹135', icon: 'soap', price: 135, qty: 3, unit: 'bar', unitPrice: 45 },
      { id: 'b', label: 'Buy 3 Get 1 Free (4 bars) — ₹168', icon: 'soap', price: 168, qty: 4, unit: 'bar', unitPrice: 42 },
      { id: 'c', label: 'Pack of 6 — ₹264', icon: 'soap', price: 264, qty: 6, unit: 'bar', unitPrice: 44 },
    ],
    answerId: 'b',
    hint: 'Remember "Buy 3 Get 1 Free" gives you 4 bars total for ₹168!',
    explanation: 'Pack of 3 = ₹45/bar · Buy 3 Get 1 Free = ₹168 ÷ 4 = ₹42/bar · Pack of 6 = ₹44/bar.',
  },
  {
    id: 'h6',
    difficulty: 'hard',
    type: 'calculator',
    prompt: 'A Calculator is priced at ₹1,180 INCLUDING 18% GST. What was its original pre-tax base price?',
    answer: 1000,
    hint: 'Tax-inclusive price = Base × 1.18. Divide ₹1,180 by 1.18.',
    explanation: '₹1,180 ÷ 1.18 = ₹1,000 base price (plus ₹180 GST = ₹1,180).',
  },
  {
    id: 'h7',
    difficulty: 'hard',
    type: 'calculator',
    prompt: 'An electronics item has a pre-tax price of ₹2,500 and 12% GST is added on top. What is the tax-inclusive final bill?',
    answer: 2800,
    hint: '10% of ₹2,500 is ₹250 and 2% is ₹50. Add ₹300 GST.',
    explanation: '12% of ₹2,500 = ₹300 GST. ₹2,500 + ₹300 = ₹2,800.',
  },
  {
    id: 'h8',
    difficulty: 'hard',
    type: 'calculator',
    prompt: 'You bought 2 shirts at ₹650 each (10% off the total bill) and paid with ₹2,000. How much change should you get?',
    answer: 830,
    hint: 'Subtotal = ₹1,300. Subtract 10% (₹130) to get ₹1,170, then subtract from ₹2,000.',
    explanation: 'Subtotal = ₹1,300. After 10% off = ₹1,170. Change = ₹2,000 − ₹1,170 = ₹830.',
  },
  {
    id: 'h9',
    difficulty: 'hard',
    type: 'budget',
    prompt: 'Build the MOST COST-EFFECTIVE study desk kit within ₹3,500! (Full bonus awarded for the lowest valid total.)',
    budget: 3500,
    requireOptimal: true,
    requirements: [
      { category: 'lamp', label: 'Desk Lamp', qty: 1 },
      { category: 'headphones', label: 'Headphones', qty: 1 },
      { category: 'calculator', label: 'Calculator', qty: 1 },
      { category: 'notebook', label: 'Notebook', qty: 2 },
    ],
    products: [
      { id: 'hb1', name: 'LED Study Lamp (20% off)', category: 'lamp', icon: 'lamp', price: 880, originalPrice: 1100, discountPct: 20 },
      { id: 'hb2', name: 'Classic Brass Lamp', category: 'lamp', icon: 'lamp', price: 1150 },
      { id: 'hb3', name: 'Studio Headphones (15% off)', category: 'headphones', icon: 'headphones', price: 1530, originalPrice: 1800, discountPct: 15 },
      { id: 'hb4', name: 'Wireless Headphones', category: 'headphones', icon: 'headphones', price: 1950 },
      { id: 'hb5', name: 'Scientific Calculator', category: 'calculator', icon: 'calculator', price: 620 },
      { id: 'hb6', name: 'Graphing Calculator', category: 'calculator', icon: 'calculator', price: 1200 },
      { id: 'hb7', name: 'Grid Notebook (10% off)', category: 'notebook', icon: 'notebook', price: 180, originalPrice: 200, discountPct: 10 },
      { id: 'hb8', name: 'Premium Hardcover', category: 'notebook', icon: 'notebook', price: 290 },
    ],
    optimalTotal: 3390,
    hint: 'Pick the lowest final price in each required category: LED Lamp ₹880 + Studio Headphones ₹1,530 + Scientific Calculator ₹620 + 2 Grid Notebooks ₹360.',
    explanation: 'Optimal basket: ₹880 + ₹1,530 + ₹620 + (2 × ₹180) = ₹3,390 — saving ₹110 under your ₹3,500 budget!',
  },
  {
    id: 'h10',
    difficulty: 'hard',
    type: 'budget',
    prompt: 'Assemble the optimal sports kit for ₹2,600 or less — aim for the lowest valid total!',
    budget: 2600,
    requireOptimal: true,
    requirements: [
      { category: 'shoes', label: 'Running Shoes', qty: 1 },
      { category: 'bottle', label: 'Water Bottle', qty: 1 },
      { category: 'ball', label: 'Cricket Ball', qty: 2 },
    ],
    products: [
      { id: 'hb9', name: 'Stride Trainers (25% off)', category: 'shoes', icon: 'shoes', price: 1500, originalPrice: 2000, discountPct: 25 },
      { id: 'hb10', name: 'Aero Pro Shoes', category: 'shoes', icon: 'shoes', price: 1720 },
      { id: 'hb11', name: 'Sports Bottle', category: 'bottle', icon: 'bottle', price: 320 },
      { id: 'hb12', name: 'Thermo Flask', category: 'bottle', icon: 'thermos', price: 590 },
      { id: 'hb13', name: 'Practice Ball (10% off)', category: 'ball', icon: 'ball', price: 270, originalPrice: 300, discountPct: 10 },
      { id: 'hb14', name: 'Match Leather Ball', category: 'ball', icon: 'ball', price: 420 },
    ],
    optimalTotal: 2360,
    hint: 'Choose Stride Trainers (₹1,500), Sports Bottle (₹320), and 2 Practice Balls (₹540).',
    explanation: 'Optimal basket: ₹1,500 + ₹320 + (2 × ₹270) = ₹2,360 — leaving ₹240 unused.',
  },
  {
    id: 'h11',
    difficulty: 'hard',
    type: 'smartShopper',
    prompt: 'You have ₹2,400 to equip a study group. Which shopping option meets ALL requirements for the lowest total cost?',
    budget: 2400,
    options: [
      { id: 'a', label: 'Store A: Individual Items + 10% Tax', detail: 'Pre-tax ₹2,200 + 10% tax = ₹2,420 (Over budget!)', icon: 'bag', total: 2420 },
      { id: 'b', label: 'Store B: All-Inclusive Combo (No extra tax)', detail: 'Flat ₹2,280 total including GST', icon: 'bag', total: 2280 },
      { id: 'c', label: 'Store C: 15% Off ₹2,500 + 10% Tax', detail: '₹2,125 + ₹212.50 = ₹2,337.50 total', icon: 'bag', total: 2337.5 },
    ],
    answerId: 'b',
    hint: 'Watch the tax! Calculate the final tax-inclusive total for Stores A, B, and C.',
    explanation: 'Store A = ₹2,420 (over budget), Store C = ₹2,337.50, Store B = ₹2,280 all-inclusive — lowest valid option!',
  },
  {
    id: 'h12',
    difficulty: 'hard',
    type: 'smartShopper',
    prompt: 'Two stores sell the same ₹2,000 backpack. Which offer leaves you paying the LEAST?',
    budget: 2000,
    options: [
      { id: 'a', label: 'Successive 20% + 10% off', detail: '₹2,000 → ₹1,600 → ₹1,440', icon: 'backpack', total: 1440 },
      { id: 'b', label: 'Flat 25% off', detail: '₹2,000 − ₹500 = ₹1,500', icon: 'backpack', total: 1500 },
      { id: 'c', label: 'Flat ₹520 off', detail: '₹2,000 − ₹520 = ₹1,480', icon: 'backpack', total: 1480 },
    ],
    answerId: 'a',
    hint: 'Compare the final rupees paid for each offer: ₹1,440 vs ₹1,500 vs ₹1,480.',
    explanation: 'Successive 20% + 10% off reduces ₹2,000 to ₹1,440 (28% total off), beating flat 25% (₹1,500) and flat ₹520 off (₹1,480).',
  },
];

export const TUTORIAL_STEPS = [
  {
    id: 'tut-1',
    type: 'discount',
    prompt: 'Practice 1: A Backpack is ₹1,000 with 20% off. What is the final price?',
    featuredProduct: { name: 'Backpack', icon: 'backpack', price: 1000, discountPct: 20 },
    answer: 800,
    explanation: '20% of ₹1,000 = ₹200 off. ₹1,000 − ₹200 = ₹800.',
  },
  {
    id: 'tut-2',
    type: 'budget',
    prompt: 'Practice 2: Add 1 Water Bottle and 1 Notebook to your basket while staying under ₹500.',
    budget: 500,
    requirements: [
      { category: 'bottle', label: 'Water Bottle', qty: 1 },
      { category: 'notebook', label: 'Notebook', qty: 1 },
    ],
    products: [
      { id: 'tb1', name: 'Everyday Bottle', category: 'bottle', icon: 'bottle', price: 240 },
      { id: 'tb2', name: 'Luxury Flask', category: 'bottle', icon: 'thermos', price: 460 },
      { id: 'tb3', name: 'Spiral Notebook', category: 'notebook', icon: 'notebook', price: 120 },
    ],
    optimalTotal: 360,
    explanation: 'Everyday Bottle (₹240) + Spiral Notebook (₹120) = ₹360 — comfortably under ₹500!',
  },
];

export function getQuestionsByDifficulty(difficulty) {
  return QUESTIONS.filter((q) => q.difficulty === difficulty);
}

export function evaluateBasket(question, cart) {
  const countsByCategory = {};
  let total = 0;

  question.products.forEach((prod) => {
    const qty = cart[prod.id] || 0;
    if (qty > 0) {
      countsByCategory[prod.category] = (countsByCategory[prod.category] || 0) + qty;
      total += prod.price * qty;
    }
  });

  const missing = [];
  const extra = [];
  question.requirements.forEach((req) => {
    const have = countsByCategory[req.category] || 0;
    if (have < req.qty) missing.push(`${req.qty - have} more ${req.label}`);
    if (have > req.qty) extra.push(`${have - req.qty} extra ${req.label}`);
  });

  const underBudget = total <= question.budget;
  const meetsList = missing.length === 0;
  const exactList = missing.length === 0 && extra.length === 0;
  const isOptimal =
    typeof question.optimalTotal === 'number' ? total <= question.optimalTotal : true;

  const isCorrect = underBudget && meetsList && (!question.requireOptimal || (exactList && isOptimal));

  return {
    total,
    remaining: question.budget - total,
    underBudget,
    meetsList,
    exactList,
    isOptimal,
    missing,
    extra,
    isCorrect,
  };
}

/* ==========================================================================
   Per-User Local Progress Persistence
   ========================================================================== */
const STORAGE_PREFIX = 'mindquest_market_master_v1_';

function getStorageKey(user) {
  const id = user?.id || 'guest';
  return `${STORAGE_PREFIX}${id}`;
}

export function loadMarketStats(user) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(user));
    if (!raw) return { attempts: 0, bestScore: 0, byDifficulty: {} };
    const parsed = JSON.parse(raw);
    return {
      attempts: parsed?.attempts || 0,
      bestScore: parsed?.bestScore || 0,
      byDifficulty: parsed?.byDifficulty || {},
    };
  } catch {
    return { attempts: 0, bestScore: 0, byDifficulty: {} };
  }
}

export function saveMarketResult(user, result) {
  const current = loadMarketStats(user);
  const prevDiff = current.byDifficulty[result.difficulty];
  const updated = {
    attempts: current.attempts + 1,
    bestScore: Math.max(current.bestScore, result.score),
    byDifficulty: {
      ...current.byDifficulty,
      [result.difficulty]: {
        attempts: (prevDiff?.attempts || 0) + 1,
        bestScore: Math.max(prevDiff?.bestScore || 0, result.score),
        lastScore: result.score,
        lastPlayedAt: result.completedAt,
      },
    },
  };
  try {
    window.localStorage.setItem(getStorageKey(user), JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return updated;
}
