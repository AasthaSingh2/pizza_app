const Inventory = require('../models/Inventory');

const getInventory = async (req, res, next) => {
  try {
    const inventory = await Inventory.find().sort({ category: 1, itemName: 1 });

    res.status(200).json({
      success: true,
      count: inventory.length,
      inventory,
    });
  } catch (error) {
    next(error);
  }
};

const createInventoryItem = async (req, res, next) => {
  try {
    const { itemName, category, quantity, threshold } = req.body;

    if (!itemName || !category || quantity === undefined || threshold === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Item name, category, quantity, and threshold are required',
      });
    }

    const inventoryItem = await Inventory.create({
      itemName,
      category,
      quantity,
      threshold,
    });

    res.status(201).json({
      success: true,
      inventoryItem,
    });
  } catch (error) {
    next(error);
  }
};

const updateInventoryItem = async (req, res, next) => {
  try {
    const inventoryItem = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    res.status(200).json({
      success: true,
      inventoryItem,
    });
  } catch (error) {
    next(error);
  }
};

const deleteInventoryItem = async (req, res, next) => {
  try {
    const inventoryItem = await Inventory.findById(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    await inventoryItem.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Inventory item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
};
