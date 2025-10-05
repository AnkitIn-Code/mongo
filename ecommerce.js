const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  color: { type: String, required: true },
  size: { type: String, required: true },
  stock: { type: Number, required: true, min: 0 }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, enum: ['Electronics', 'Apparel', 'Footwear', 'Fitness', 'Accessories'] },
  description: { type: String, trim: true },
  variants: [variantSchema]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

async function connectDB() {
  await mongoose.connect('mongodb://localhost:27017/ecommerce', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
}

async function seedData() {
  await Product.deleteMany({});

  await Product.insertMany([
    {
      name: "Winter Jacket",
      price: 200,
      category: "Apparel",
      description: "Warm and stylish winter jacket for cold weather",
      variants: [
        { _id: "686f68ed2bf5384209b236b2", color: "Black", size: "S", stock: 8 },
        { _id: "686f68ed2bf5384209b236b3", color: "Gray", size: "M", stock: 12 }
      ]
    },
    {
      name: "Smartphone",
      price: 699,
      category: "Electronics",
      description: "Latest model smartphone with advanced features",
      variants: []
    },
    {
      name: "Running Shoes",
      price: 120,
      category: "Footwear",
      description: "Comfortable running shoes for daily exercise",
      variants: [
        { _id: "686f68ed2bf5384209b236af", color: "Red", size: "M", stock: 10 },
        { _id: "686f68ed2bf5384209b236b1", color: "Blue", size: "L", stock: 5 }
      ]
    },
    {
      name: "Laptop",
      price: 1299,
      category: "Electronics",
      description: "High-performance laptop for work and gaming",
      variants: [
        { _id: "686f68ed2bf5384209b236c1", color: "Silver", size: "15-inch", stock: 3 },
        { _id: "686f68ed2bf5384209b236c2", color: "Space Gray", size: "13-inch", stock: 7 }
      ]
    },
    {
      name: "Yoga Mat",
      price: 45,
      category: "Fitness",
      description: "Non-slip yoga mat for comfortable practice",
      variants: [
        { _id: "686f68ed2bf5384209b236d1", color: "Purple", size: "Standard", stock: 20 },
        { _id: "686f68ed2bf5384209b236d2", color: "Green", size: "Extra Thick", stock: 15 }
      ]
    }
  ]);
}

async function getAllProducts() {
  return await Product.find();
}

async function getProductsByCategory(category) {
  return await Product.find({ category });
}

async function getProductsByColor(color) {
  return await Product.find({ 'variants.color': color });
}

async function createProduct(productData) {
  const product = new Product(productData);
  return await product.save();
}

async function addVariant(productId, variantData) {
  return await Product.findByIdAndUpdate(
    productId,
    { $push: { variants: variantData } },
    { new: true }
  );
}

async function updateVariantStock(productId, variantId, newStock) {
  return await Product.findOneAndUpdate(
    { _id: productId, 'variants._id': variantId },
    { $set: { 'variants.$.stock': newStock } },
    { new: true }
  );
}

async function getProductStats() {
  return await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
    { $sort: { count: -1 } }
  ]);
}

async function main() {
  await connectDB();
  await seedData();

  const allProducts = await getAllProducts();
  console.log("All Products:", allProducts);

  const electronics = await getProductsByCategory("Electronics");
  console.log("Electronics Products:", electronics);

  const blueProducts = await getProductsByColor("Blue");
  console.log("Products with Blue Variants:", blueProducts);

  await Product.updateOne({ name: "Smartphone" }, { $set: { price: 649 } });
  await Product.updateOne(
    { name: "Winter Jacket" },
    { $push: { variants: { _id: "686f68ed2bf5384209b236b4", color: "Navy Blue", size: "L", stock: 6 } } }
  );
  await updateVariantStock("Running Shoes", "686f68ed2bf5384209b236b1", 8);
  await Product.updateOne(
    { name: "Laptop" },
    { $pull: { variants: { _id: "686f68ed2bf5384209b236c2" } } }
  );

  const stats = await getProductStats();
  console.log("Product Stats:", stats);

  mongoose.connection.close();
}

main();
