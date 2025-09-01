# Syria Marketplace

A comprehensive marketplace website for Syria that allows users to post, buy, and sell across multiple categories including cars, real estate, electronics, furniture, jobs, and services.

## Features

- **Multi-Category Marketplace**: Cars, Real Estate, Electronics, Furniture, Jobs, Services
- **Advanced Search**: Filter by city, price range, condition, and more
- **High Traffic Optimized**: Built for scalability and performance
- **Real-time Updates**: Live notifications and chat
- **Mobile Responsive**: Works perfectly on all devices
- **Arabic Language Support**: Full RTL support for Arabic content
- **Secure Authentication**: JWT-based user authentication
- **Image Upload**: Cloud storage for product images
- **Advanced Filtering**: Multiple search criteria and sorting options

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Search**: Elasticsearch
- **File Storage**: Cloudinary
- **Real-time**: Socket.io
- **Authentication**: JWT

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd syria-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/syria-marketplace

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Project Structure

```
syria-marketplace/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── utils/           # Utility functions
├── public/               # Static files
└── docs/                # Documentation
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Products
- `GET /api/products` - Get all products with filters
- `POST /api/products` - Create new product
- `GET /api/products/:id` - Get product by ID
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id/products` - Get products by category

### Search
- `GET /api/search` - Advanced search with filters
- `GET /api/search/suggestions` - Search suggestions

## Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker build -t syria-marketplace .
docker run -p 5000:5000 syria-marketplace
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please contact the development team.
