import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Users, Truck } from 'lucide-react';

const Hero: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-white to-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Rent Premium
                <span className="text-blue-600"> Furniture</span>
                <br />
                Affordably
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Perfect for students, professionals, and anyone who needs quality furniture without the commitment. 
                Flexible rental terms from 1 week to 12 months.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
              >
                Browse Furniture
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                Learn More
              </Link>
            </div>

            <div className="flex flex-wrap gap-8">
              <div className="flex items-center space-x-2">
                <div className="bg-yellow-100 rounded-full p-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">4.8/5 Rating</p>
                  <p className="text-sm text-gray-600">From 1000+ customers</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="bg-green-100 rounded-full p-2">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">50,000+</p>
                  <p className="text-sm text-gray-600">Happy customers</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="bg-blue-100 rounded-full p-2">
                  <Truck className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Free Delivery</p>
                  <p className="text-sm text-gray-600">Within 24 hours</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10">
              <img
                src="https://images.pexels.com/photos/1148955/pexels-photo-1148955.jpeg"
                alt="Modern living room"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-xl p-6 max-w-xs">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">$</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">From $50/week</p>
                    <p className="text-xs text-gray-500">Premium furniture rental</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-8 left-8 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
            <div className="absolute bottom-8 right-8 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;