'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { mockProducts } from '../data/products';

export default function POS() {
  const [cart, setCart] = useState([]);
  const [showReceipt, setShowReceipt] = useState(false);

  const addToCart = (product) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.id === product.id);
      if (existingItem) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const checkout = () => {
    if (cart.length === 0) return;
    setShowReceipt(true);
  };

  const confirmCheckout = () => {
    setShowReceipt(false);
    setCart([]);
  };

  const cancelCheckout = () => {
    setShowReceipt(false);
  };

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  return (
    <div className="pos-layout">
      {/* Main Content Area */}
      <main className="main-content">
        <header className="header">
          <div>
            <h1 className="brand">ZIP EAT</h1>
            <p className="text-muted">Premium Processed Food POS</p>
          </div>
        </header>

        <div className="product-grid">
          {mockProducts.map((product, idx) => (
            <div 
              key={product.id} 
              className="product-card animate-fade-in"
              style={{ animationDelay: `${idx * 0.1}s` }}
              onClick={() => addToCart(product)}
            >
              <div className="product-image-container">
                <Image 
                  src={product.image_url} 
                  alt={product.name} 
                  width={300} 
                  height={300} 
                  unoptimized // Since these are local generated images
                />
              </div>
              <div className="product-info">
                <h3 className="product-name" title={product.name}>{product.name}</h3>
                <p className="product-price">฿{product.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Cart Sidebar */}
      <aside className="cart-sidebar">
        <div className="cart-header">
          <h2>Current Order</h2>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">No items in cart</div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="cart-item animate-fade-in">
                <div className="item-details">
                  <span className="item-name">{item.name}</span>
                  <span className="item-price">฿{(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <div className="quantity-controls">
                  <button className="qty-btn" onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, -1); }}>-</button>
                  <span>{item.quantity}</span>
                  <button className="qty-btn" onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, 1); }}>+</button>
                  <button className="remove-btn" onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="total-row">
            <span>Total</span>
            <span style={{ color: 'var(--accent)' }}>฿{total.toFixed(2)}</span>
          </div>
          <button 
            className="checkout-btn" 
            onClick={checkout}
            disabled={cart.length === 0}
            style={{ opacity: cart.length === 0 ? 0.5 : 1, cursor: cart.length === 0 ? 'not-allowed' : 'pointer' }}
          >
            Checkout
          </button>
        </div>
      </aside>

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content">
            <h2>Order Summary</h2>
            <div className="receipt-items">
              {cart.map(item => (
                <div key={item.id} className="receipt-item">
                  <span>{item.name} x {item.quantity}</span>
                  <span>฿{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="receipt-total">
              <span>Total Amount</span>
              <span style={{ color: 'var(--accent)' }}>฿{total.toFixed(2)}</span>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={cancelCheckout}>Cancel</button>
              <button className="confirm-btn" onClick={confirmCheckout}>Confirm Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
