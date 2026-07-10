const Pizza = require('../models/Pizza');

const getPizzas = async (req, res, next) => {
  try {
    const pizzas = await Pizza.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pizzas.length,
      pizzas,
    });
  } catch (error) {
    next(error);
  }
};

const getPizzaById = async (req, res, next) => {
  try {
    const pizza = await Pizza.findById(req.params.id);

    if (!pizza) {
      return res.status(404).json({
        success: false,
        message: 'Pizza not found',
      });
    }

    res.status(200).json({
      success: true,
      pizza,
    });
  } catch (error) {
    next(error);
  }
};

const createPizza = async (req, res, next) => {
  try {
    const { name, description, image, price } = req.body;

    if (!name || !description || !image || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, image, and price are required',
      });
    }

    const pizza = await Pizza.create({
      name,
      description,
      image,
      price,
    });

    res.status(201).json({
      success: true,
      pizza,
    });
  } catch (error) {
    next(error);
  }
};

const updatePizza = async (req, res, next) => {
  try {
    const pizza = await Pizza.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!pizza) {
      return res.status(404).json({
        success: false,
        message: 'Pizza not found',
      });
    }

    res.status(200).json({
      success: true,
      pizza,
    });
  } catch (error) {
    next(error);
  }
};

const deletePizza = async (req, res, next) => {
  try {
    const pizza = await Pizza.findById(req.params.id);

    if (!pizza) {
      return res.status(404).json({
        success: false,
        message: 'Pizza not found',
      });
    }

    await pizza.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Pizza deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPizzas,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
};
