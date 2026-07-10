const mongoose = require('mongoose');
const Inventory = require('../src/models/Inventory');

const frontendOptions = {
  bases: ['Thin Crust', 'Cheese Burst', 'Hand Tossed', 'Whole Wheat', 'Crispy Thin'],
  sauces: ['Classic Tomato', 'Pesto', 'Barbecue', 'Spicy Arrabbiata', 'White Garlic'],
  cheeses: ['Mozzarella', 'Cheddar', 'Parmesan', 'Vegan Cheese', 'Feta'],
  veggies: ['Onion', 'Capsicum', 'Mushroom', 'Olives', 'Corn', 'Jalapeno'],
};

const categories = {
  bases: 'Base',
  sauces: 'Sauce',
  cheeses: 'Cheese',
  veggies: 'Veggies',
};


const getInventoryKey = (category, itemName) => `${category}::${itemName}`;

async function main() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in the environment');
  }

  await mongoose.connect(mongoUri);

  try {
    const wanted = [
      ...frontendOptions.bases.map((itemName) => ({ category: categories.bases, itemName })),
      ...frontendOptions.sauces.map((itemName) => ({ category: categories.sauces, itemName })),
      ...frontendOptions.cheeses.map((itemName) => ({ category: categories.cheeses, itemName })),
      ...frontendOptions.veggies.map((itemName) => ({ category: categories.veggies, itemName })),
    ];


    const inventoryItems = await Inventory.find({
      $or: wanted.map(({ category, itemName }) => ({ category, itemName })),
    });

    const inventoryMap = new Map(
      inventoryItems.map((it) => [getInventoryKey(it.category, it.itemName), it])
    );

    const missing = wanted.filter(
      ({ category, itemName }) => !inventoryMap.has(getInventoryKey(category, itemName))
    );

    const lowStock = wanted
      .map(({ category, itemName }) => {
        const inv = inventoryMap.get(getInventoryKey(category, itemName));
        if (!inv) return null;
        return { category, itemName, quantity: inv.quantity, threshold: inv.threshold };
      })
      .filter(Boolean)
      .filter((x) => x.quantity < x.threshold);

    if (missing.length) {
      console.log('Inventory validation: MISSING items (exact match by itemName required)');
      for (const m of missing) {
        console.log(`- ${m.category} :: ${m.itemName}`);
      }
    } else {
      console.log('Inventory validation: no missing items');
    }

    if (lowStock.length) {
      console.log('Inventory validation: LOW stock items (quantity < threshold)');
      for (const l of lowStock) {
        console.log(`- ${l.category} :: ${l.itemName} (qty=${l.quantity}, threshold=${l.threshold})`);
      }
    }

    if (missing.length) {
      process.exitCode = 1;
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error('Validation failed:', err.message);
  process.exit(1);
});

