const express = require('express');
const router = express.Router();
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

// POST /categories - criar categoria
router.post('/', createCategory);

// GET /categories - listar todas as categorias
router.get('/', getAllCategories);

// GET /categories/:id - obter categoria por ID
router.get('/:id', getCategoryById);

// PUT /categories/:id - atualizar categoria
router.put('/:id', updateCategory);

// DELETE /categories/:id - excluir categoria
router.delete('/:id', deleteCategory);

module.exports = router;