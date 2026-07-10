require('dotenv').config();

const mongoose = require('mongoose');
const Inventory = require('../src/models/Inventory');

// Source of truth for UI ingredient option names
const FRONTEND_INGREDIENTS = {
  bases: ["Thin Crust", "Cheese Burst", "Hand Tossed", "Whole Wheat", "Crispy Thin"],
  sauces: ["Classic Tomato", "Pesto", "Barbecue", "Spicy Arrabbiata", "White Garlic"],
  cheeses: ["Mozzarella", "Cheddar", "Parmesan", "Vegan Cheese", "Feta"],
  veggies: ["Onion", "Capsicum", "Mushroom", "Olives", "Corn", "Jalapeno"],
};

const categories = {
  bases: 'Base',
  sauces: 'Sauce',
  cheeses: 'Cheese',
  veggies: 'Veggies',
};

const DEFAULT_QUANTITY = 100;
const DEFAULT_THRESHOLD = 20;

const wanted = [
  ...FRONTEND_INGREDIENTS.bases.map((itemName) => ({
    category: categories.bases,
    itemName,
  })),
  ...FRONTEND_INGREDIENTS.sauces.map((itemName) => ({
    category: categories.sauces,
    itemName,
  })),
  ...FRONTEND_INGREDIENTS.cheeses.map((itemName) => ({
    category: categories.cheeses,
    itemName,
  })),
  ...FRONTEND_INGREDIENTS.veggies.map((itemName) => ({
    category: categories.veggies,
    itemName,
  })),
];

function buildQuerySet() {
  return wanted.map(({ category, itemName }) => ({ category, itemName }));
}

async function syncInventory() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in the environment');
  }

  await mongoose.connect(mongoUri);

  try {
    const inventoryItems = await Inventory.find({
      $or: buildQuerySet(),
    });

    const existingMap = new Map(
      inventoryItems.map((it) => [`${it.category}::${it.itemName}`, it])
    );

    const toCreate = [];
    for (const { category, itemName } of wanted) {
      const key = `${category}::${itemName}`;
      if (!existingMap.has(key)) {
        toCreate.push({
          category,
          itemName,
          quantity: DEFAULT_QUANTITY,
          threshold: DEFAULT_THRESHOLD,
        });
      }
    }

    if (toCreate.length) {
      await Inventory.insertMany(toCreate, { ordered: true });
    }

    console.log(
      `sync-inventory complete. Created ${toCreate.length} missing inventory item(s).`
    );
  } finally {
    await mongoose.disconnect();
  }
}

syncInventory()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('sync-inventory failed:', err.message);
    process.exit(1);
  });

