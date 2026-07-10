const Inventory = require('../models/Inventory');

const buildIngredientRequirements = ({ pizzaBase, sauce, cheese, veggies = [] }) => {
  const ingredients = [
    { category: 'Base', itemName: pizzaBase },
    { category: 'Sauce', itemName: sauce },
    { category: 'Cheese', itemName: cheese },
    ...veggies.map((itemName) => ({ category: 'Veggies', itemName })),
  ];

  return Array.from(
    ingredients
      .reduce((requirements, ingredient) => {
        const key = `${ingredient.category}:${ingredient.itemName}`;
        const existing = requirements.get(key);

        if (existing) {
          existing.requiredQuantity += 1;
        } else {
          requirements.set(key, {
            ...ingredient,
            requiredQuantity: 1,
          });
        }

        return requirements;
      }, new Map())
      .values()
  );
};

const getUnavailableIngredients = async (orderDetails) => {
  const requirements = buildIngredientRequirements(orderDetails);
  const inventoryQuery = requirements.map(({ category, itemName }) => ({
    category,
    itemName,
  }));

  const inventoryItems = await Inventory.find({ $or: inventoryQuery });

  return requirements.filter((requiredItem) => {
    const inventoryItem = inventoryItems.find(
      (item) =>
        item.category === requiredItem.category &&
        item.itemName === requiredItem.itemName
    );

    return (
      !inventoryItem ||
      inventoryItem.quantity < requiredItem.requiredQuantity
    );
  });
};

const reduceInventoryStock = async (orderDetails, session) => {
  const requirements = buildIngredientRequirements(orderDetails);

  for (const requiredItem of requirements) {
    const updateResult = await Inventory.updateOne(
      {
        category: requiredItem.category,
        itemName: requiredItem.itemName,
        quantity: { $gte: requiredItem.requiredQuantity },
      },
      {
        $inc: { quantity: -requiredItem.requiredQuantity },
      },
      { session }
    );

    if (updateResult.modifiedCount !== 1) {
      const error = new Error(
        `${requiredItem.itemName} is no longer available in stock`
      );
      error.statusCode = 409;
      throw error;
    }
  }
};

module.exports = {
  getUnavailableIngredients,
  reduceInventoryStock,
};
