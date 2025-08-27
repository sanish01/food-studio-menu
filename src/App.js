import React, { useState, useEffect } from 'react';
import { Search, Phone, MapPin, AlertCircle, Clock } from 'lucide-react';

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
        <div className="space-y-2">
          {item.type.map((type, index) => (
            <div key={index} className="flex justify-between">
              <span className="text-sm text-gray-600">{type}</span>
              <span className="font-semibold text-teal-500">{item.price[index]}</span>
            </div>
          ))}
        </div>
      );
    }

    if (typeof item.type === 'string' && Array.isArray(item.price)) {
      return (
        <div>
          <p className="text-sm text-gray-600 mb-1">{item.type}</p>
          <div className="flex gap-2 flex-wrap">
            {item.price.map((price, index) => (
              <span key={index} className="font-semibold text-teal-500">{price}</span>
            ))}
          </div>
        </div>
      );
    }

    return <span className="text-lg font-bold text-teal-500">{item.price}</span>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading menu...</p>
      </div>
    );
  }

  if (error && !menuData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Menu Unavailable</h2>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-orange-500 text-white px-4 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

return (
  <div className="flex flex-col min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
    {/* Header */}
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold">{menuData.restaurant.name}</h1>
          <p className="text-gray-600">{menuData.restaurant.description}</p>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mt-2 max-[400px]:flex-col max-[400px]:gap-1">
            <div className="flex items-center"><Phone className="h-4 w-4 mr-1" />{menuData.restaurant.phone}</div>
            <div className="flex items-center"><MapPin className="h-4 w-4 mr-1" />{menuData.restaurant.address}</div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search menu items..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="flex overflow-x-auto space-x-2 pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              selectedCategory === 'all' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            All Items
          </button>
          {menuData.categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-1 rounded-full flex items-center whitespace-nowrap ${
                selectedCategory === category.id ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
      </div>
    </header>

    {/* Menu Items */}
    <main className="flex-grow max-w-4xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 min-[600px]:grid-cols-2 gap-4 max-[600px]:min-w-[300px]" >
        {filteredItems().map((item) => (
          <div key={item.id + item.name} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800">{item.name}</h3>
            {item.description && <p className="text-gray-600 mb-2">{item.description}</p>}
            {renderPriceOptions(item)}
            <p className="mt-2 text-xs text-gray-400">{item.category}</p>
          </div>
        ))}
      </div>
      {filteredItems().length === 0 && (
        <div className="text-center py-10">
          <p className="text-gray-500">No items found. Try a different search or category.</p>
        </div>
      )}
    </main>

    {/* Footer */}
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-1">{menuData.restaurant.name}</h3>
          <p className="text-gray-300 mb-2">Thank you for choosing us!</p>
          <div className="flex items-center justify-center gap-4 text-sm">
            <div className="flex items-center">
              <a href="https://www.facebook.com/thefood.studio.th" target="_blank" rel="noopener noreferrer">
                <img src="Facebook_Logo_Primary.png" alt="Facebook" className="h-6 w-6" />
              </a>
            </div>
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-2" />
              {menuData.restaurant.phone}
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-2" />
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
