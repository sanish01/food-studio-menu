import React, { useState, useEffect } from 'react';
import { Search, Phone, MapPin, AlertCircle, Clock } from 'lucide-react';
import './RestaurantMenu.css';

const RestaurantMenu = () => {
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const loadMenuData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/menu.json');
        if (!response.ok) {
          throw new Error('Failed to load menu data');
        }
        const data = await response.json();
        setMenuData(data);
      } catch (err) {
        console.error('Error loading menu:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadMenuData();
  }, []);

  const filteredItems = () => {
    if (!menuData) return [];

    let items = [];
    menuData.categories
      .filter(category => category.items && category.items.length > 0)
      .forEach(category => {
        if (selectedCategory === 'all' || selectedCategory === category.id) {
          category.items.forEach(item => {
            items.push({ ...item, category: category.name });
          });
        }
      });

    if (searchTerm) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (Array.isArray(item.type) && item.type.some(type => type.toLowerCase().includes(searchTerm.toLowerCase())))
      );
    }

    return items;
  };

  const renderPriceOptions = (item) => {
    if (Array.isArray(item.type) && Array.isArray(item.price)) {
      return (
        <div className="price-options-space">
          {item.type.map((type, index) => (
            <div key={index} className="price-option-row">
              <span className="price-type">{type}</span>
              <span className="price-value">{item.price[index]}</span>
            </div>
          ))}
        </div>
      );
    }

    if (typeof item.type === 'string' && Array.isArray(item.price)) {
      return (
        <div>
          <p className="price-type-single">{item.type}</p>
          <div className="price-list">
            {item.price.map((price, index) => (
              <span key={index} className="price-value">{price}</span>
            ))}
          </div>
        </div>
      );
    }

    return <span className="price-single">{item.price}</span>;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <p className="loading-text">Loading menu...</p>
      </div>
    );
  }

  if (error && !menuData) {
    return (
      <div className="error-container">
        <div className="error-content">
          <AlertCircle className="error-icon" />
          <h2 className="error-title">Menu Unavailable</h2>
          <button 
            onClick={() => window.location.reload()} 
            className="retry-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <div className="restaurant-info">
              <h1 className="restaurant-name">{menuData.restaurant.name}</h1>
              <p className="restaurant-description">{menuData.restaurant.description}</p>
              <div className="restaurant-details">
                <div className="restaurant-detail">
                  <Phone />
                  {menuData.restaurant.phone}
                </div>
                <div className="restaurant-detail">
                  <MapPin />
                  {menuData.restaurant.address}
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="search-container">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search menu items..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="category-filters">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`category-button all ${selectedCategory === 'all' ? 'active' : 'inactive'}`}
              >
                All Items
              </button>
              {menuData.categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`category-button ${selectedCategory === category.id ? 'active' : 'inactive'}`}
                >
                  <span>{category.icon}</span>
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Menu Items */}
        <main className="main-content">
          <div className="menu-grid">
            {filteredItems().map((item) => (
              <div key={item.id + item.name} className="menu-item">
                <h3 className="item-name">{item.name}</h3>
                {item.description && <p className="item-description">{item.description}</p>}
                {renderPriceOptions(item)}
                <p className="item-category">{item.category}</p>
              </div>
            ))}
          </div>
          {filteredItems().length === 0 && (
            <div className="no-items">
              <p className="no-items-text">No items found. Try a different search or category.</p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-info">
              <h3 className="footer-title">{menuData.restaurant.name}</h3>
              <p className="footer-message">Thank you for choosing us!</p>
              <div className="footer-details">
                <div className="footer-detail">
                  <Phone />
                  {menuData.restaurant.phone}
                </div>
                <div className="footer-detail">
                  <Clock />
                  {menuData.restaurant.hours || "Open Daily 8AM - 10PM"}
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
  );
};

export default RestaurantMenu;