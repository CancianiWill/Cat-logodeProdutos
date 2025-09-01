const Category = require('./category');
const Product = require('./product');

// Definir associações
Category.hasMany(Product, { foreignKey: 'categoryId' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });

module.exports = {
  Category,
  Product
};