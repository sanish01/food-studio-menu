import React, { useState, useEffect } from 'react';
import { Search, Clock, Star, Phone, MapPin, AlertCircle, Flame, Leaf } from 'lucide-react';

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
        
        // Option 1: Load from JSON file in public folder
        const response = await fetch('/menu.json');
        if (!response.ok) {
          throw new Error('Failed to load menu data');
        }
        const data = await response.json();
        setMenuData(data);
        
        // Option 2: Load from CMS API (uncomment to use)
        // const cmsData = await fetchFromCMS();
        // setMenuData(cmsData);
        
      } catch (err) {
        console.error('Error loading menu:', err);
        setError(err.message);
        // Fallback to sample data if JSON fails
        setMenuData(getSampleData());
      } finally {
        setLoading(false);
      }
    };

    loadMenuData();
  }, []);

  // CMS Integration Functions
  // const fetchFromCMS = async () => {
  //   // Example for Strapi CMS
  //   try {
  //     const response = await fetch('https://your-strapi-url.com/api/menu?populate=*');
  //     const data = await response.json();
  //     return transformStrapiData(data);
  //   } catch (error) {
  //     console.error('CMS fetch error:', error);
  //     throw error;
  //   }
  // };

  const transformStrapiData = (strapiData) => {
    // Transform Strapi data structure to match our JSON format
    return {
      restaurant: strapiData.data.attributes.restaurant,
      categories: strapiData.data.attributes.categories.data.map(cat => ({
        id: cat.attributes.slug,
        name: cat.attributes.name,
        icon: cat.attributes.icon,
        items: cat.attributes.items.data.map(item => ({
          id: item.id,
          name: item.attributes.name,
          price: item.attributes.price,
          description: item.attributes.description,
          // ... map other fields
        }))
      }))
    };
  };

  // Fallback sample data
  const getSampleData = () => ({
    restaurant: {
      name: "Delicious Bites",
      description: "Authentic flavors, fresh ingredients",
      phone: "+1 (555) 123-4567",
      address: "123 Food Street, City"
    },
    categories: [
      {
        id: "appetizers",
        name: "Appetizers",
        icon: "🥗",
        items: [
          {
            id: 1,
            name: "Crispy Spring Rolls",
            price: "$8.99",
            description: "Fresh vegetables wrapped in crispy pastry, served with sweet chili sauce",
            isVegetarian: true,
            isSpicy: false,
            rating: 4.5,
            isAvailable: true
          }
        ]
      }
    ]
  });

  const filteredItems = () => {
    if (!menuData) return [];
    
    let items = [];
    menuData.categories
      .filter(category => category.items && category.items.length > 0)
      .forEach(category => {
        if (selectedCategory === 'all' || selectedCategory === category.id) {
          category.items
            .filter(item => item.isAvailable !== false)
            .forEach(item => {
              items.push({ ...item, category: category.name });
            });
        }
      });

    if (searchTerm) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return items.sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
  };

  const getSpiceIndicator = (spiceLevel) => {
    if (!spiceLevel || spiceLevel === 0) return null;
    return Array(spiceLevel).fill('🌶️').join('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading menu...</p>
        </div>
      </div>
    );
  }

  if (error && !menuData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Menu Unavailable</h2>
          <p className="text-gray-600 mb-4">We're having trouble loading our menu right now.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center mb-4">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {menuData.restaurant.name}
            </h1>
            <p className="text-gray-600 mb-3">{menuData.restaurant.description}</p>
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-1" />
                {menuData.restaurant.phone}
              </div>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                {menuData.restaurant.address}
              </div>
            </div>
            {menuData.settings?.lastUpdated && (
              <p className="text-xs text-gray-400 mt-2">
                Last updated: {new Date(menuData.settings.lastUpdated).toLocaleDateString()}
              </p>
            )}
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search menu items..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div className="flex overflow-x-auto space-x-2 pb-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Items
            </button>
            {menuData.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors flex items-center ${
                  selectedCategory === category.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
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
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid gap-4">
          {filteredItems().map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 relative"
            >
              {/* Popular/New badges */}
              <div className="absolute top-4 right-4 flex space-x-2">
                {item.isPopular && (
                  <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                    Popular
                  </span>
                )}
                {item.isNew && (
                  <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                    New
                  </span>
                )}
                {item.originalPrice && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    Sale
                  </span>
                )}
              </div>

              <div className="flex justify-between items-start mb-3 pr-20">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold text-gray-800 mr-3">
                      {item.name}
                    </h3>
                  </div>
                  
                  <p className="text-gray-600 mb-3">{item.description}</p>
                  
                  {/* Dietary indicators */}
                  <div className="flex items-center space-x-2 mb-3">
                    {item.isVegetarian && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full flex items-center">
                        <Leaf className="h-3 w-3 mr-1" />
                        Veg
                      </span>
                    )}
                    {item.isVegan && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        🌱 Vegan
                      </span>
                    )}
                    {item.isGlutenFree && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        GF
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full flex items-center">
                        <Flame className="h-3 w-3 mr-1" />
                        {getSpiceIndicator(item.spiceLevel) || 'Spicy'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-orange-600">
                        {item.price}
                      </span>
                      {item.originalPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          {item.originalPrice}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {item.rating && (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                          <span>{item.rating}</span>
                          {item.reviewCount && (
                            <span className="ml-1">({item.reviewCount})</span>
                          )}
                        </div>
                      )}
                      {item.cookingTime && (
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{item.cookingTime}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nutritional info */}
                  {item.nutritionalInfo && (
                    <div className="mt-3 text-xs text-gray-500">
                      {item.nutritionalInfo.calories} cal | 
                      Protein: {item.nutritionalInfo.protein} | 
                      Carbs: {item.nutritionalInfo.carbs} | 
                      Fat: {item.nutritionalInfo.fat}
                    </div>
                  )}

                  {/* Allergens */}
                  {item.allergens && item.allergens.length > 0 && (
                    <div className="mt-2 text-xs text-gray-500">
                      <span className="font-medium">Allergens:</span> {item.allergens.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems().length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No items found matching your search.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-4">{menuData.restaurant.name}</h3>
            <p className="text-gray-300 mb-4">Thank you for choosing us!</p>
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                {menuData.restaurant.phone}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                {menuData.restaurant.hours || "Open Daily 10AM - 10PM"}
              </div>
            </div>
            {menuData.settings && (
              <div className="mt-4 text-xs text-gray-400">
                {menuData.settings.taxRate && <span>Tax: {(menuData.settings.taxRate * 100)}% | </span>}
                {menuData.settings.serviceCharge && <span>Service: {(menuData.settings.serviceCharge * 100)}%</span>}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RestaurantMenu;