# ShoeZone Frontend

React frontend for the ShoeZone Shoes Store application.

## Features

### Public Pages
- **Home** - Hero section, featured products, categories, and brands
- **Products** - Browse all products with filters (category, brand, price, gender)
- **Product Detail** - View product details, sizes, and stock
- **Categories** - Browse all categories
- **Brands** - Browse all brands
- **Login/Register** - User authentication

### Admin Pages (Shop Owner Only)
- **Dashboard** - Overview with statistics
- **Manage Users** - Add, edit, delete, activate/deactivate users
- **Manage Products** - Add, edit, delete products with images
- **Manage Categories** - Add, edit, delete categories
- **Manage Brands** - Add, edit, delete brands

## Tech Stack

- React 18
- React Router DOM
- Axios for API calls
- React Hot Toast for notifications
- React Icons
- Vite for build tool

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The app will run on `http://localhost:3000`

## Project Structure

```
frontend/
├── public/
│   └── shoe.svg
├── src/
│   ├── components/
│   │   ├── Loading.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProductCard.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ManageBrands.jsx
│   │   │   ├── ManageCategories.jsx
│   │   │   ├── ManageProducts.jsx
│   │   │   └── ManageUsers.jsx
│   │   ├── Brands.jsx
│   │   ├── Categories.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Products.jsx
│   │   └── Register.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## User Roles

| Feature | Customer | Shop Owner |
|---------|----------|------------|
| View Products | ✅ | ✅ |
| View Categories | ✅ | ✅ |
| View Brands | ✅ | ✅ |
| Admin Dashboard | ❌ | ✅ |
| Manage Users | ❌ | ✅ |
| Manage Products | ❌ | ✅ |
| Manage Categories | ❌ | ✅ |
| Manage Brands | ❌ | ✅ |

## API Configuration

The frontend is configured to proxy API requests to `http://localhost:5000`. Make sure the backend server is running before starting the frontend.
