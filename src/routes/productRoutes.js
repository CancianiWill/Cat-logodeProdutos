const express = require('express');
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

// POST /products - criar produto
router.post('/', createProduct);

// GET /products - listar produtos (com paginação, busca e filtro)
router.get('/', getAllProducts);

// GET /products/:id - obter produto por ID
router.get('/:id', getProductById);

// PUT /products/:id - atualizar produto
router.put('/:id', updateProduct);

// DELETE /products/:id - excluir produto
router.delete('/:id', deleteProduct);

module.exports = router;