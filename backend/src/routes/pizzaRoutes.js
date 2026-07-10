const express = require('express');
const {
  createPizza,
  deletePizza,
  getPizzaById,
  getPizzas,
  updatePizza,
} = require('../controllers/pizzaController');
const { admin, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router
  .route('/')
  .get(getPizzas)
  .post(protect, admin, createPizza);

router
  .route('/:id')
  .get(getPizzaById)
  .put(protect, admin, updatePizza)
  .delete(protect, admin, deletePizza);

module.exports = router;
