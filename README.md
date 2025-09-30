# Quick Shop - E-commerce Store

A full-stack e-commerce application built with the MERN stack (MongoDB, Express.js, React, Node.js) and deployed on Azure Cloud.

## 🚀 Features

### Core Features
- **Product Catalog**: Browse products with filtering, sorting, and search
- **User Authentication**: JWT-based login/register with secure password hashing
- **Shopping Cart**: Add/remove items, quantity management
- **Checkout & Orders**: Complete order flow with order history
- **Admin Dashboard**: Product and order management for administrators

### Technical Features
- **Frontend**: React with Redux Toolkit for state management
- **Backend**: Express.js with RESTful API design
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Styling**: TailwindCSS for responsive design
- **Deployment**: Azure App Service (backend) + Azure Static Web Apps (frontend)

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account
- Azure account (for deployment)
- Git

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mern-ecommerce-store.git
cd mern-ecommerce-store
```

### 2. Install Dependencies
```bash
# Install all dependencies
npm run install-all

# Or install separately
npm run install-backend
npm run install-frontend
```

### 3. Environment Configuration

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=7d
ALLOWED_ORIGINS=http://localhost:3000
```

#### Frontend (.env)
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Quick Shop
```

### 4. MongoDB Atlas Setup

1. Create a MongoDB Atlas account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (free tier available)
3. Create a database user
4. Whitelist your IP address
5. Get your connection string and update `MONGODB_URI` in backend/.env

### 5. Run the Application

#### Development Mode
```bash
# Run backend (from root directory)
npm run dev-backend

# Run frontend (from root directory, in another terminal)
npm run dev-frontend
```

#### Production Mode
```bash
# Build frontend
npm run build-frontend

# Start backend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Product Endpoints
- `GET /api/products` - Get all products (with filtering/pagination)
- `GET /api/products/:id` - Get single product
- `GET /api/products/categories` - Get all categories
- `GET /api/products/featured` - Get featured products
- `GET /api/products/search` - Search products

### Cart Endpoints
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:productId` - Update cart item quantity
- `DELETE /api/cart/:productId` - Remove item from cart
- `DELETE /api/cart` - Clear entire cart

### Order Endpoints
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/cancel` - Cancel order

### Admin Endpoints
- `GET /api/admin/products` - Get all products (admin)
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/orders` - Get all orders (admin)
- `PUT /api/admin/orders/:id/status` - Update order status
- `GET /api/admin/dashboard` - Get dashboard statistics

## 🚀 Azure Deployment

### Prerequisites
- Azure CLI installed
- Azure account with active subscription
- GitHub account (for CI/CD)

### 1. Deploy Backend to Azure App Service

```bash
# Run the deployment script
./deploy-backend.ps1
```

Or manually:
```bash
# Create resource group
az group create --name mern-store-rg --location "East US"

# Create App Service plan
az appservice plan create --name mern-store-backend-plan --resource-group mern-store-rg --sku F1 --is-linux

# Create web app
az webapp create --resource-group mern-store-rg --plan mern-store-backend-plan --name mern-store-backend --runtime "NODE|18-lts"

# Configure app settings
az webapp config appsettings set --resource-group mern-store-rg --name mern-store-backend --settings \
  NODE_ENV=production \
  PORT=8080 \
  MONGODB_URI="your-mongodb-uri" \
  JWT_SECRET="your-jwt-secret"
```

### 2. Deploy Frontend to Azure Static Web Apps

```bash
# Run the deployment script
./deploy-frontend.ps1
```

Or use GitHub Actions:
1. Fork this repository
2. Go to Azure Portal → Static Web Apps → Create
3. Connect your GitHub repository
4. Set build details:
   - App location: `./frontend`
   - Output location: `build`
5. Azure will automatically create a GitHub Action workflow

### 3. Environment Variables for Production

Update these in Azure:

#### Backend App Service Settings:
- `NODE_ENV`: production
- `PORT`: 8080
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: Strong secret key
- `ALLOWED_ORIGINS`: Your frontend URL

#### Frontend Environment Variables:
- `REACT_APP_API_URL`: Your backend Azure App Service URL

### 4. Custom Domain (Optional)

Configure custom domains in Azure Portal for both frontend and backend services.

## 📁 Project Structure

```
mern-ecommerce-store/
├── backend/
│   ├── models/          # Mongoose models
│   ├── routes/          # Express routes
│   ├── middleware/      # Custom middleware
│   ├── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Redux store & slices
│   │   ├── utils/       # Utility functions
│   │   └── App.js
│   └── package.json
├── .github/
│   └── workflows/       # GitHub Actions
├── deploy-backend.ps1   # Backend deployment script
├── deploy-frontend.ps1  # Frontend deployment script
└── README.md
```

## 🔧 Development

### Adding New Features

1. **Backend**: Create routes in `backend/routes/`, add models in `backend/models/`
2. **Frontend**: Create components in `frontend/src/components/`, add pages in `frontend/src/pages/`
3. **State Management**: Add new slices in `frontend/src/store/slices/`

### Code Style

- Use ESLint for JavaScript linting
- Follow React best practices
- Use meaningful variable names
- Add comments for complex logic

### Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check your MongoDB Atlas connection string
   - Ensure IP is whitelisted
   - Verify database user credentials

2. **CORS Issues**
   - Update `ALLOWED_ORIGINS` in backend environment
   - Check frontend API URL configuration

3. **Azure Deployment Issues**
   - Verify environment variables are set correctly
   - Check Azure CLI authentication
   - Review deployment logs in Azure Portal

4. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Check Node.js version compatibility
   - Verify all environment variables are set

### Getting Help

- Check the [Issues](https://github.com/your-username/mern-ecommerce-store/issues) page
- Create a new issue with detailed error information
- Join our [Discord community](https://discord.gg/your-server)

## 📞 Support

For support, email support@example.com or join our Discord server.

## 🎉 Acknowledgments

- MongoDB Atlas for database hosting
- Azure for cloud deployment
- TailwindCSS for styling framework
- React and Redux communities for excellent documentation

---

**Built with ❤️ using the MERN stack**