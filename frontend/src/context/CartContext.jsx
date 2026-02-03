import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('shoeZoneCart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart:', error);
        localStorage.removeItem('shoeZoneCart');
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('shoeZoneCart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, selectedSize, quantity = 1) => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return false;
    }

    const existingItemIndex = cartItems.findIndex(
      item => item.productId === product._id && item.size === selectedSize.size
    );

    if (existingItemIndex > -1) {
      // Update quantity if item already exists
      const newQuantity = cartItems[existingItemIndex].quantity + quantity;
      
      if (newQuantity > selectedSize.stock) {
        toast.error(`Only ${selectedSize.stock} items available in this size`);
        return false;
      }

      const updatedCart = [...cartItems];
      updatedCart[existingItemIndex].quantity = newQuantity;
      setCartItems(updatedCart);
    } else {
      // Add new item
      if (quantity > selectedSize.stock) {
        toast.error(`Only ${selectedSize.stock} items available in this size`);
        return false;
      }

      const cartItem = {
        productId: product._id,
        name: product.name,
        brand: product.brand?.name || 'Unknown',
        price: product.discountPrice || product.price,
        originalPrice: product.price,
        image: product.images?.[0] || '',
        size: selectedSize.size,
        stock: selectedSize.stock,
        quantity
      };

      setCartItems([...cartItems, cartItem]);
    }

    toast.success('Added to cart!');
    return true;
  };

  const removeFromCart = (productId, size) => {
    setCartItems(cartItems.filter(
      item => !(item.productId === productId && item.size === size)
    ));
    toast.success('Removed from cart');
  };

  const updateQuantity = (productId, size, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId, size);
      return;
    }

    const itemIndex = cartItems.findIndex(
      item => item.productId === productId && item.size === size
    );

    if (itemIndex > -1) {
      if (quantity > cartItems[itemIndex].stock) {
        toast.error(`Only ${cartItems[itemIndex].stock} items available`);
        return;
      }

      const updatedCart = [...cartItems];
      updatedCart[itemIndex].quantity = quantity;
      setCartItems(updatedCart);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('shoeZoneCart');
    toast.success('Cart cleared');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
