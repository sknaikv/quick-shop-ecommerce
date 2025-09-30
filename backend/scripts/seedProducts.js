const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('MongoDB connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const sampleProducts = [
  // Electronics
  {
    name: "iPhone 15 Pro Max",
    description: "The latest flagship iPhone with advanced camera system, A17 Pro chip, and titanium design. Experience the future of mobile technology.",
    price: 1199.99,
    category: "Electronics",
    stock: 25,
    images: [
      {
        url: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500",
        altText: "iPhone 15 Pro Max front view",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1567721913486-6585f069b332?w=500",
        altText: "iPhone 15 Pro Max back view",
        isMain: false
      }
    ],
    features: [
      "A17 Pro chip with 6-core GPU",
      "Pro camera system with 5x telephoto",
      "Titanium design",
      "Action Button",
      "USB-C connector"
    ],
    specifications: {
      storage: "256GB",
      display: "6.7-inch Super Retina XDR",
      camera: "48MP Main, 12MP Ultra Wide, 12MP Telephoto",
      battery: "Up to 29 hours video playback",
      os: "iOS 17"
    },
    tags: ["smartphone", "apple", "premium", "camera", "5g"]
  },
  {
    name: "MacBook Air M2",
    description: "Supercharged by the M2 chip, the redesigned MacBook Air combines incredible performance and up to 18 hours of battery life.",
    price: 1299.99,
    category: "Electronics",
    stock: 15,
    images: [
      {
        url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500",
        altText: "MacBook Air M2 open view",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500",
        altText: "MacBook Air M2 side view",
        isMain: false
      }
    ],
    features: [
      "M2 chip with 8-core CPU",
      "13.6-inch Liquid Retina display",
      "Up to 18 hours battery life",
      "MagSafe charging",
      "Two Thunderbolt ports"
    ],
    specifications: {
      processor: "Apple M2 chip",
      memory: "8GB unified memory",
      storage: "256GB SSD",
      display: "13.6-inch Liquid Retina",
      weight: "2.7 pounds"
    },
    tags: ["laptop", "apple", "m2", "portable", "productivity"]
  },
  {
    name: "Sony WH-1000XM5 Headphones",
    description: "Industry-leading noise canceling wireless headphones with crystal clear hands-free calling and Alexa voice control.",
    price: 399.99,
    category: "Electronics",
    stock: 40,
    images: [
      {
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
        altText: "Sony WH-1000XM5 headphones",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500",
        altText: "Sony headphones detail view",
        isMain: false
      }
    ],
    features: [
      "Industry-leading noise canceling",
      "30-hour battery life",
      "Quick charge - 3 min for 3 hours",
      "Speak-to-chat technology",
      "Multipoint connection"
    ],
    specifications: {
      driver: "30mm",
      frequency: "4Hz-40,000Hz",
      battery: "30 hours",
      charging: "USB-C",
      weight: "250g"
    },
    tags: ["headphones", "wireless", "noise-canceling", "sony", "premium"]
  },
  
  // Clothing
  {
    name: "Classic Denim Jacket",
    description: "Timeless denim jacket crafted from premium cotton denim. Perfect for layering and adding a casual touch to any outfit.",
    price: 89.99,
    category: "Clothing",
    stock: 30,
    images: [
      {
        url: "https://images.unsplash.com/photo-1544966503-7cc4ac882d24?w=500",
        altText: "Classic denim jacket front view",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
        altText: "Classic denim jacket styled",
        isMain: false
      }
    ],
    features: [
      "100% cotton denim",
      "Classic button closure",
      "Two chest pockets",
      "Adjustable waist tabs",
      "Vintage wash finish"
    ],
    specifications: {
      material: "100% Cotton",
      fit: "Regular",
      care: "Machine wash cold",
      origin: "Made in USA",
      sizes: "XS-XXL"
    },
    tags: ["denim", "jacket", "casual", "cotton", "classic"]
  },
  {
    name: "Organic Cotton T-Shirt",
    description: "Super soft organic cotton t-shirt with a relaxed fit. Sustainably made and perfect for everyday wear.",
    price: 24.99,
    category: "Clothing",
    stock: 50,
    images: [
      {
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
        altText: "Organic cotton t-shirt",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1583743814966-8936f37f8302?w=500",
        altText: "Organic cotton t-shirt lifestyle",
        isMain: false
      }
    ],
    features: [
      "100% organic cotton",
      "Relaxed fit",
      "Pre-shrunk",
      "Tagless for comfort",
      "Available in multiple colors"
    ],
    specifications: {
      material: "100% Organic Cotton",
      weight: "5.3 oz",
      fit: "Relaxed",
      neckline: "Crew neck",
      care: "Machine washable"
    },
    tags: ["t-shirt", "organic", "cotton", "sustainable", "basic"]
  },
  
  // Books
  {
    name: "The Art of Web Development",
    description: "A comprehensive guide to modern web development covering HTML, CSS, JavaScript, and popular frameworks. Perfect for beginners and professionals.",
    price: 49.99,
    category: "Books",
    stock: 20,
    images: [
      {
        url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500",
        altText: "The Art of Web Development book cover",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500",
        altText: "Web development book open pages",
        isMain: false
      }
    ],
    features: [
      "500+ pages of content",
      "Step-by-step tutorials",
      "Real-world projects",
      "Code examples included",
      "Updated for 2024"
    ],
    specifications: {
      pages: "524",
      publisher: "Tech Publishing",
      language: "English",
      format: "Paperback",
      isbn: "978-1234567890"
    },
    tags: ["programming", "web-development", "javascript", "tutorial", "learning"]
  },
  {
    name: "Mindfulness and Meditation Guide",
    description: "Discover inner peace and reduce stress with this practical guide to mindfulness and meditation practices for daily life.",
    price: 19.99,
    category: "Books",
    stock: 35,
    images: [
      {
        url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500",
        altText: "Mindfulness and Meditation Guide book",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500",
        altText: "Meditation book with peaceful setting",
        isMain: false
      }
    ],
    features: [
      "Beginner-friendly approach",
      "Daily meditation exercises",
      "Stress reduction techniques",
      "Scientific backing",
      "Illustrated guides"
    ],
    specifications: {
      pages: "280",
      publisher: "Wellness Books",
      language: "English",
      format: "Paperback",
      isbn: "978-0987654321"
    },
    tags: ["mindfulness", "meditation", "wellness", "self-help", "stress-relief"]
  },
  
  // Home & Garden
  {
    name: "Smart Plant Monitoring System",
    description: "Keep your plants healthy with this IoT-enabled monitoring system that tracks soil moisture, light, and temperature.",
    price: 79.99,
    category: "Home & Garden",
    stock: 18,
    images: [
      {
        url: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=500",
        altText: "Smart plant monitoring system",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1585298723682-7115561c51b7?w=500",
        altText: "Plant monitor in use",
        isMain: false
      }
    ],
    features: [
      "Real-time monitoring",
      "Mobile app integration",
      "Water level alerts",
      "Light sensor included",
      "Long battery life"
    ],
    specifications: {
      connectivity: "WiFi + Bluetooth",
      battery: "6 months",
      sensors: "Moisture, Light, Temperature",
      app: "iOS & Android",
      range: "100 feet"
    },
    tags: ["smart-home", "gardening", "iot", "plants", "monitoring"]
  },
  {
    name: "Luxury Bamboo Cutting Board Set",
    description: "Eco-friendly bamboo cutting board set with built-in compartments for organized food preparation. Includes 3 different sizes.",
    price: 45.99,
    category: "Home & Garden",
    stock: 25,
    images: [
      {
        url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500",
        altText: "Luxury bamboo cutting board set",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1584990347449-c4b1c4096db9?w=500",
        altText: "Bamboo cutting board in kitchen",
        isMain: false
      }
    ],
    features: [
      "100% sustainable bamboo",
      "Antimicrobial surface",
      "Non-slip rubber feet",
      "Easy to clean",
      "Set of 3 sizes"
    ],
    specifications: {
      material: "Premium Bamboo",
      sizes: "Large: 18x12, Medium: 14x10, Small: 10x8",
      thickness: "0.75 inch",
      care: "Hand wash recommended",
      certification: "FSC Certified"
    },
    tags: ["kitchen", "bamboo", "cutting-board", "eco-friendly", "cooking"]
  },
  
  // Sports
  {
    name: "Professional Yoga Mat",
    description: "Premium non-slip yoga mat with excellent cushioning and grip. Perfect for all types of yoga and fitness exercises.",
    price: 69.99,
    category: "Sports & Outdoors",
    stock: 30,
    images: [
      {
        url: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=500",
        altText: "Professional yoga mat",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500",
        altText: "Yoga mat in use",
        isMain: false
      }
    ],
    features: [
      "6mm thick cushioning",
      "Non-slip surface",
      "Eco-friendly TPE material",
      "Lightweight and portable",
      "Easy to clean"
    ],
    specifications: {
      dimensions: "72 x 24 inches",
      thickness: "6mm",
      material: "TPE (Thermoplastic Elastomer)",
      weight: "2.5 lbs",
      care: "Wipe clean with damp cloth"
    },
    tags: ["yoga", "fitness", "exercise", "mat", "wellness"]
  },
  
  // Beauty
  {
    name: "Vitamin C Serum",
    description: "Powerful anti-aging vitamin C serum that brightens skin, reduces fine lines, and provides antioxidant protection.",
    price: 34.99,
    category: "Beauty & Health",
    stock: 40,
    images: [
      {
        url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500",
        altText: "Vitamin C serum bottle",
        isMain: true
      },
      {
        url: "https://images.unsplash.com/photo-1620916297026-a4e3ee9fe432?w=500",
        altText: "Vitamin C serum with dropper",
        isMain: false
      }
    ],
    features: [
      "20% Vitamin C concentration",
      "Hyaluronic acid included",
      "Antioxidant protection",
      "Brightens skin tone",
      "Reduces fine lines"
    ],
    specifications: {
      volume: "30ml",
      ingredients: "Vitamin C, Hyaluronic Acid, Vitamin E",
      skinType: "All skin types",
      application: "Morning use",
      shelf: "12 months after opening"
    },
    tags: ["skincare", "vitamin-c", "serum", "anti-aging", "beauty"]
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing products
    console.log('Clearing existing products...');
    await Product.deleteMany({});
    
    // Insert sample products
    console.log('Inserting sample products...');
    const insertedProducts = await Product.insertMany(sampleProducts);
    
    console.log(`Successfully seeded ${insertedProducts.length} products!`);
    
    // Display summary
    const categoryCount = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    console.log('\nProducts by category:');
    categoryCount.forEach(cat => {
      console.log(`${cat._id}: ${cat.count} products`);
    });
    
    console.log('\nDatabase seeding completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleProducts };