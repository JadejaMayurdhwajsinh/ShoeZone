# ShoeZone Backend API

A RESTful API for a Shoes Store with two user roles: Shop Owner and Customer.

## Features

- **Authentication**: Register, Login, JWT-based authentication
- **User Management** (Shop Owner only): Add, Update, Delete, Toggle status
- **Category Management**: CRUD operations with image upload
- **Brand Management**: CRUD operations with logo upload
- **Product Management**: Full CRUD with multiple image uploads, stock management

## Tech Stack

- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer for file uploads
- Express Validator for validation

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shoezone
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

3. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update profile | Private |
| PUT | `/api/auth/change-password` | Change password | Private |

### Users (Shop Owner Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get single user |
| POST | `/api/users` | Create user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| PATCH | `/api/users/:id/toggle-status` | Toggle user active status |

### Categories
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/categories` | Get all categories | Public |
| GET | `/api/categories/:id` | Get single category | Public |
| POST | `/api/categories` | Create category | Shop Owner |
| PUT | `/api/categories/:id` | Update category | Shop Owner |
| DELETE | `/api/categories/:id` | Delete category | Shop Owner |

### Brands
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/brands` | Get all brands | Public |
| GET | `/api/brands/:id` | Get single brand | Public |
| POST | `/api/brands` | Create brand | Shop Owner |
| PUT | `/api/brands/:id` | Update brand | Shop Owner |
| DELETE | `/api/brands/:id` | Delete brand | Shop Owner |

### Products
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | Get all products | Public |
| GET | `/api/products/featured` | Get featured products | Public |
| GET | `/api/products/category/:id` | Get products by category | Public |
| GET | `/api/products/brand/:id` | Get products by brand | Public |
| GET | `/api/products/:id` | Get single product | Public |
| POST | `/api/products` | Create product | Shop Owner |
| PUT | `/api/products/:id` | Update product | Shop Owner |
| DELETE | `/api/products/:id` | Delete product | Shop Owner |
| PATCH | `/api/products/:id/stock` | Update stock | Shop Owner |

## User Roles

- **customer**: Can browse products, categories, and brands
- **shopowner**: Full access to manage users, products, categories, and brands

## Request Examples

### Register Shop Owner
```json
POST /api/auth/register
{
    "name": "Shop Owner",
    "email": "owner@shoezone.com",
    "password": "password123",
    "role": "shopowner"
}
```

### Create Product
```json
POST /api/products
Content-Type: multipart/form-data

{
    "name": "Nike Air Max",
    "description": "Classic running shoes",
    "price": 150,
    "discountPrice": 120,
    "category": "categoryId",
    "brand": "brandId",
    "sizes": [{"size": 8, "stock": 10}, {"size": 9, "stock": 15}],
    "color": "White",
    "material": "Mesh",
    "gender": "unisex",
    "images": [file1, file2]
}
```
