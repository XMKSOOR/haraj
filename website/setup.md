# Syria Marketplace - Setup Guide

## 🚀 Quick Start

This guide will help you set up the Syria Marketplace project on your local machine.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (v4.4 or higher)
- **Git**

## 📋 Installation Steps

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd syria-marketplace
```

### 2. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/syria-marketplace

# JWT Secret (Generate a strong secret for production)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Database Setup

Start MongoDB:

```bash
# On Windows
"C:\Program Files\MongoDB\Server\{version}\bin\mongod.exe"

# On macOS/Linux
mongod
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start them separately:
# Backend only
npm run server

# Frontend only
npm run client
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api/health

## 📁 Project Structure

```
server/
├── models/           # Database models
│   ├── User.js      # User authentication & profile
│   ├── Product.js   # Product/listing management
│   ├── Category.js  # Product categories
│   ├── Comment.js   # Comment system
│   └── Notification.js # Notification system
├── routes/           # API endpoints
│   ├── auth.js      # Authentication routes
│   ├── products.js  # Product management
│   ├── categories.js # Category management
│   ├── search.js    # Search & filtering
│   ├── users.js     # User management
│   ├── comments.js  # Comment system
│   └── notifications.js # Notification system
├── middleware/       # Custom middleware
│   └── auth.js      # JWT authentication
├── utils/           # Utility functions
│   └── uploadImage.js # Image upload helpers
└── index.js         # Main server file
```

```
syria-marketplace/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   ├── public/            # Static files
│   └── package.json       # Frontend dependencies
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── utils/           # Utility functions
├── package.json          # Backend dependencies
└── README.md            # Project documentation
```

## 🔧 Configuration Options

### Database Configuration

The application uses MongoDB. You can configure the connection in the `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/syria-marketplace
```

### Image Upload (Cloudinary)

For image uploads, you'll need a Cloudinary account:

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Get your credentials from the dashboard
3. Add them to your `.env` file

### JWT Secret

Generate a strong JWT secret for production:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🚀 Production Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in your environment
2. Configure your production database
3. Set up proper JWT secrets
4. Configure CORS origins
5. Set up rate limiting

### Frontend Deployment

1. Build the frontend:
   ```bash
   cd client
   npm run build
   ```

2. Deploy the `build` folder to your hosting service

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CORS_ORIGIN=https://yourdomain.com
```

## 🧪 Testing

### Backend Tests

```bash
npm test
```

### Frontend Tests

```bash
cd client
npm test
```

## 📊 Database Seeding

To populate the database with sample data:

```bash
# Create a seed script
node scripts/seed.js
```

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product by ID
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `GET /api/categories/:id/products` - Get products by category

### Search
- `GET /api/search` - Advanced search
- `GET /api/search/suggestions` - Search suggestions

### Comments
- `GET /api/comments/product/:adId` - Get comments for a product
- `POST /api/comments` - Create a new comment
- `PUT /api/comments/:id` - Update a comment
- `DELETE /api/comments/:id` - Delete a comment
- `POST /api/comments/:id/like` - Toggle like on comment
- `POST /api/comments/:id/dislike` - Toggle dislike on comment
- `GET /api/comments/:id/replies` - Get replies for a comment

### Notifications
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/mark-all-read` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification
- `GET /api/notifications/stats/summary` - Get notification statistics

## 🛠️ Development Tools

### Code Formatting

```bash
# Format backend code
npm run format

# Format frontend code
cd client
npm run format
```

### Linting

```bash
# Lint backend code
npm run lint

# Lint frontend code
cd client
npm run lint
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Make sure MongoDB is running
   - Check your connection string in `.env`

2. **Port Already in Use**
   - Change the PORT in your `.env` file
   - Kill processes using the port

3. **Module Not Found Errors**
   - Run `npm install` in both root and client directories
   - Clear node_modules and reinstall

4. **CORS Errors**
   - Check your CORS configuration in the backend
   - Ensure frontend URL is in allowed origins

### Getting Help

If you encounter issues:

1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure all dependencies are installed
4. Check the MongoDB connection

## 🆕 New Features

### Comment System
The marketplace now includes a comprehensive comment system that allows users to:
- Comment on products and listings
- Reply to existing comments (nested comments)
- Like and dislike comments
- Edit and delete their own comments
- Receive notifications when someone comments on their listings

### Notification System
A real-time notification system that provides:
- Instant notifications for various activities
- Multiple notification types (comments, likes, offers, etc.)
- Read/unread status management
- Automatic cleanup of expired notifications
- Detailed notification statistics

### Base44 API Integration
The system is designed to work with Base44 API for enhanced functionality:
- External comment management
- Cross-platform notification handling
- Advanced entity management capabilities

For detailed API documentation, see `COMMENTS_NOTIFICATIONS.md`

## 📈 Performance Optimization

### Backend
- Enable compression
- Use proper indexing
- Implement caching
- Optimize database queries

### Frontend
- Enable code splitting
- Optimize images
- Use lazy loading
- Implement proper caching

## 🔒 Security Considerations

1. **Environment Variables**: Never commit sensitive data
2. **JWT Secrets**: Use strong, unique secrets
3. **Input Validation**: Validate all user inputs
4. **Rate Limiting**: Prevent abuse
5. **HTTPS**: Use HTTPS in production
6. **CORS**: Configure properly for production

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

---

**Happy coding! 🎉**

