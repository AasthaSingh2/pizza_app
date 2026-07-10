const express = require('express');
const {
  createInventoryItem,
  deleteInventoryItem,
  getInventory,
  updateInventoryItem,
} = require('../controllers/inventoryController');
const { admin, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, admin);

router
  .route('/')
  .get(getInventory)
  .post(createInventoryItem);

router
  .route('/:id')
  .put(updateInventoryItem)
  .delete(deleteInventoryItem);

module.exports = router;
