import React from 'react';

// Import real components
export { default as Register } from './Register';
export { default as Products } from './Products';
export { default as ProductDetail } from './ProductDetail';
export { default as Cart } from './Cart';

// Placeholder pages for now - these can be expanded later
export const Checkout = () => (
  <div className="min-h-screen flex items-center justify-center">
    <h1 className="text-2xl font-bold">Checkout Page - Coming Soon</h1>
  </div>
);

export const Profile = () => (
  <div className="min-h-screen flex items-center justify-center">
    <h1 className="text-2xl font-bold">Profile Page - Coming Soon</h1>
  </div>
);

export const Orders = () => (
  <div className="min-h-screen flex items-center justify-center">
    <h1 className="text-2xl font-bold">Orders Page - Coming Soon</h1>
  </div>
);

export const OrderDetail = () => (
  <div className="min-h-screen flex items-center justify-center">
    <h1 className="text-2xl font-bold">Order Detail Page - Coming Soon</h1>
  </div>
);

export const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-700 mb-4">Page Not Found</h2>
      <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
      <a href="/" className="btn btn-primary">Go Home</a>
    </div>
  </div>
);