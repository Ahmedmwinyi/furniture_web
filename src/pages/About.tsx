import React from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Truck,
  Calendar,
  ArrowRight,
} from "lucide-react";

const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            About Our Furniture Rental Service
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Transforming spaces with quality furniture rentals for homes and
            businesses
          </p>
        </div>

        {/* Our Story */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Story</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-700 mb-4">
                Founded in 2023, our furniture rental service began with a
                simple idea: to provide high-quality, stylish furniture without
                the commitment of ownership.
              </p>
              <p className="text-gray-700 mb-4">
                We noticed that many people needed temporary furniture solutions
                - whether for a new apartment, a short-term work assignment, or
                staging a home for sale - but the options were limited and often
                expensive.
              </p>
              <p className="text-gray-700">
                Today, we're proud to offer one of the largest selections of
                rental furniture with flexible terms and exceptional customer
                service.
              </p>
            </div>
            <div className="bg-gray-100 rounded-lg overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc"
                alt="Our showroom"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Why Choose Our Service
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Box className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Quality Furniture
              </h3>
              <p className="text-gray-600">
                We source only the highest quality furniture from trusted
                manufacturers, ensuring durability and style in every piece.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Flexible Terms
              </h3>
              <p className="text-gray-600">
                Rent for as little as one month or as long as you need. Upgrade,
                swap, or return items anytime.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Truck className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Free Delivery
              </h3>
              <p className="text-gray-600">
                We handle delivery and setup at no extra cost. Our team will
                place each item exactly where you want it.
              </p>
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Meet Our Team
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                name: "Alex Johnson",
                role: "Founder & CEO",
                image: "https://randomuser.me/api/portraits/men/32.jpg",
              },
              {
                name: "Sarah Williams",
                role: "Operations Manager",
                image: "https://randomuser.me/api/portraits/women/44.jpg",
              },
              {
                name: "Michael Chen",
                role: "Customer Experience",
                image: "https://randomuser.me/api/portraits/men/29.jpg",
              },
              {
                name: "Emily Rodriguez",
                role: "Design Consultant",
                image: "https://randomuser.me/api/portraits/women/68.jpg",
              },
            ].map((person, index) => (
              <div key={index} className="text-center">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-white shadow-md">
                  <img
                    src={person.image}
                    alt={person.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {person.name}
                </h3>
                <p className="text-gray-600">{person.role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Space?
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Browse our catalog and find the perfect furniture pieces for your
            home or office.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Furniture Catalog
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
