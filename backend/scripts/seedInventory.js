require('dotenv').config();

const mongoose = require('mongoose');
const Inventory = require('../src/models/Inventory');

const categories = {
  Bases: 'Base',
  Sauces: 'Sauce',
  Cheeses: 'Cheese',
  Veggies: 'Veggies',
};

const FRONTEND_INGREDIENTS = {
  // Matches: frontend/src/pages/user/PizzaBuilder.jsx
  bases: ["Thin Crust", "Cheese Burst", "Hand Tossed", "Whole Wheat", "Crispy Thin"],
  sauces: ["Classic Tomato", "Pesto", "Barbecue", "Spicy Arrabbiata", "White Garlic"],
  cheeses: ["Mozzarella", "Cheddar", "Parmesan", "Vegan Cheese", "Feta"],
  veggies: ["Onion", "Capsicum", "Mushroom", "Olives", "Corn", "Jalapeno"],
};

const DEFAULT_QUANTITY = 100;
const DEFAULT_THRESHOLD = 20;

const inventoryData = [
  ...FRONTEND_INGREDIENTS.bases.map((itemName) => ({
    category: categories.Bases,
    itemName,
    quantity: DEFAULT_QUANTITY,
    threshold: DEFAULT_THRESHOLD,
  })),
  ...FRONTEND_INGREDIENTS.sauces.map((itemName) => ({
    category: categories.Sauces,
    itemName,
    quantity: DEFAULT_QUANTITY,
    threshold: DEFAULT_THRESHOLD,
  })),
  ...FRONTEND_INGREDIENTS.cheeses.map((itemName) => ({
    category: categories.Cheeses,
    itemName,
    quantity: DEFAULT_QUANTITY,
    threshold: DEFAULT_THRESHOLD,
  })),
  ...FRONTEND_INGREDIENTS.veggies.map((itemName) => ({
    category: categories.Veggies,
    itemName,
    quantity: DEFAULT_QUANTITY,
    threshold: DEFAULT_THRESHOLD,
  })),
];


async function seedInventory() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in the environment');
  }

  await mongoose.connect(mongoUri);

  try {
    await Inventory.deleteMany({});

    const inserted = await Inventory.insertMany(inventoryData, { ordered: true });
    console.log(`Seed complete. Inserted ${inserted.length} inventory items.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedInventory()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  });

