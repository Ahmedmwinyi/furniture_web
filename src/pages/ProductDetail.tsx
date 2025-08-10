import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Plus, Minus, ShoppingCart, Calendar, Truck, Shield, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { CartItem } from '../types';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getFurnitureById, addToCart } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [duration, setDuration] = useState(4); // weeks
  const [startDate, setStartDate] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const furniture = getFurnitureById(id!);

  console.log(id)
  
  if (!furniture) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
          <button
            onClick={() => navigate('/catalog')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  const totalPrice = furniture.price * duration;
  const securityDeposit = Math.round(totalPrice * 0.15); // 15% security deposit
  const endDate = startDate ? new Date(new Date(startDate).getTime() + duration * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '';

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!startDate) {
      alert('Please select a start date');
      return;
    }

    const cartItem: CartItem = {
      id: `${furniture.id}${Date.now()}`,
      furniture,
      duration,
      startDate,
      endDate,
      totalPrice,
      securityDeposit,
    };

    addToCart(cartItem);
    navigate('/cart');
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/catalog')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Catalog
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg">
              <img
                src={furniture.images[currentImageIndex]}
                alt={furniture.name}
                className="w-full h-full object-cover"
              />
            </div>
            {furniture.images.length > 1 && (
              <div className="flex space-x-2">
                {furniture.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentImageIndex ? 'border-blue-600' : 'border-gray-200'
                    }`}
                  >
                    <img src={image} alt={`${furniture.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{furniture.name}</h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  <Star className="h-5 w-5 text-yellow-400 fill-current" />
                  <span className="text-lg font-medium">{furniture.rating}</span>
                  <span className="text-gray-500">({furniture.reviews} reviews)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full capitalize">
                    {furniture.category}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-full capitalize">
                    {furniture.style}
                  </span>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">{furniture.description}</p>
            </div>

            {/* Specifications */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Specifications</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Dimensions</span>
                  <p className="font-medium">{furniture.dimensions}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Material</span>
                  <p className="font-medium">{furniture.material}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Color</span>
                  <p className="font-medium">{furniture.color}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Availability</span>
                  <p className="font-medium text-green-600">Available</p>
                </div>
              </div>
            </div>

            {/* Rental Configuration */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Rental Details</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={minDate.toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rental Duration: {duration} weeks
                  </label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setDuration(Math.max(1, duration - 1))}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 py-2 bg-gray-100 rounded-lg min-w-[60px] text-center">
                      {duration}
                    </span>
                    <button
                      onClick={() => setDuration(Math.min(52, duration + 1))}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Minimum 1 week, Maximum 52 weeks
                  </p>
                </div>

                {endDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      disabled
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Weekly Rate</span>
                  <span className="font-medium">${furniture.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{duration} weeks</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${totalPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Security Deposit</span>
                  <span className="font-medium">${securityDeposit}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-gray-900">${totalPrice + securityDeposit}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={!startDate || !furniture.available}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
            >
              <ShoppingCart className="h-5 w-5" />
              <span>Add to Cart</span>
            </button>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full p-3 mx-auto mb-2 w-12 h-12 flex items-center justify-center">
                  <Truck className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-sm text-gray-600">Free Delivery</p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 rounded-full p-3 mx-auto mb-2 w-12 h-12 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-sm text-gray-600">Damage Protection</p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 rounded-full p-3 mx-auto mb-2 w-12 h-12 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <p className="text-sm text-gray-600">Flexible Terms</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;