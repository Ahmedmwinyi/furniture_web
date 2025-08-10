import React from 'react';
import { Shield, Truck, CreditCard, RefreshCw, Users, FileText } from 'lucide-react';

const Features: React.FC = () => {
  const features = [
    {
      icon: Shield,
      title: 'Secure & Safe',
      description: 'All furniture is professionally cleaned and sanitized before delivery',
      color: 'text-green-600 bg-green-100'
    },
    {
      icon: Truck,
      title: 'Free Delivery',
      description: 'Free delivery and pickup within 24 hours of your rental date',
      color: 'text-blue-600 bg-blue-100'
    },
    {
      icon: CreditCard,
      title: 'Flexible Payment',
      description: 'Multiple payment options with secure online transactions',
      color: 'text-purple-600 bg-purple-100'
    },
    {
      icon: RefreshCw,
      title: 'Easy Returns',
      description: 'Simple return process with scheduled pickup at your convenience',
      color: 'text-orange-600 bg-orange-100'
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Our customer support team is available around the clock',
      color: 'text-red-600 bg-red-100'
    },
    {
      icon: FileText,
      title: 'Digital Contracts',
      description: 'Streamlined digital contract process for quick rental approval',
      color: 'text-indigo-600 bg-indigo-100'
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-gray-900">Why Choose FurniRent?</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            We make furniture rental simple, affordable, and hassle-free
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center space-y-4 p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className={`inline-flex p-4 rounded-full ${feature.color}`}>
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;