const { Product, Category } = require('../models');
const { Op } = require('sequelize');

// Criar produto
const createProduct = async (req, res) => {
  try {
    const { name, description, price, categoryId } = req.body;
    
    if (!name || !price || !categoryId) {
      return res.status(400).json({ 
        error: 'Nome, preço e categoria são obrigatórios' 
      });
    }

    // Verificar se a categoria existe
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ error: 'Categoria não encontrada' });
    }

    const product = await Product.create({ 
      name, 
      description, 
      price, 
      categoryId 
    });

    // Buscar o produto com a categoria incluída
    const productWithCategory = await Product.findByPk(product.id, {
      include: [Category]
    });

    res.status(201).json(productWithCategory);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Listar produtos com paginação, busca e filtro
const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, q, categoryId } = req.query;
    const offset = (page - 1) * limit;

    // Construir condições de busca
    const where = {};
    
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { description: { [Op.like]: `%${q}%` } }
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [Category],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      products: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Obter produto por ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: [Category]
    });

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Atualizar produto
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, categoryId } = req.body;

    if (!name || !price || !categoryId) {
      return res.status(400).json({ 
        error: 'Nome, preço e categoria são obrigatórios' 
      });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    // Verificar se a categoria existe
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ error: 'Categoria não encontrada' });
    }

    await product.update({ name, description, price, categoryId });

    // Buscar o produto atualizado com a categoria incluída
    const updatedProduct = await Product.findByPk(id, {
      include: [Category]
    });

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Excluir produto
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    await product.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
};