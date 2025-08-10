import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {  useAuth } from "../context/AuthContext";
import {
  Package,
  Clock,
  Truck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const Orders: React.FC = () => {
  const { orders } = useApp();
  const { user } = useAuth();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Please Sign In
          </h2>
          <p className="text-gray-600 mb-6">
            You need to be signed in to view your orders.
          </p>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
            <Package className="h-12 w-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No Orders Yet
          </h2>
          <p className="text-gray-600 mb-6">
            You haven't placed any orders with us yet.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Furniture
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "DELIVERED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-blue-100 text-blue-800";
      case "shipped":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Orders</h1>
          <p className="text-gray-600">View and manage your rental orders</p>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="divide-y divide-gray-200">
            {orders.map((order) => (
              <div key={order.id} className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        Order #{String(order.id).slice(0, 8)}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Placed on {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="mt-4 md:mt-0">
                    <p className="text-lg font-semibold text-gray-900">
                      ${order.totalAmount.toFixed(2)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleOrderExpand(order.id)}
                  className="mt-4 text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium"
                >
                  {expandedOrder === order.id ? (
                    <>
                      <ChevronUp className="h-4 w-4 mr-1" />
                      Hide details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4 mr-1" />
                      View details
                    </>
                  )}
                </button>

                {expandedOrder === order.id && (
                  <div className="mt-6 border-t border-gray-200 pt-6">
                    <h4 className="text-md font-medium text-gray-900 mb-4">
                      Order Details
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-sm font-medium text-gray-500 mb-2">
                          Items
                        </h5>
                        <div className="space-y-4">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex">
                              <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-100">
                                {item.furniture.images.length > 0 && (
                                  <img
                                    src={item.furniture.images[0]}
                                    alt={item.furniture.name}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="ml-4">
                                <p className="text-sm font-medium text-gray-900">
                                  {item.furniture.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {item.duration} weeks rental
                                </p>
                                <p className="text-sm text-gray-500">
                                  ${item.furniture.price}/week
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-sm font-medium text-gray-500 mb-2">
                          Delivery Information
                        </h5>
                        <div className="space-y-2">
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Start Date:</span>{" "}
                            {new Date(order.startDate).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">End Date:</span>{" "}
                            {new Date(order.endDate).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">
                              Delivery Address:
                            </span>{" "}
                            {order.deliveryAddress}
                          </p>
                        </div>

                        <h5 className="text-sm font-medium text-gray-500 mt-4 mb-2">
                          Payment Summary
                        </h5>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="text-gray-900">
                              ${order.subtotal}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">
                              Security Deposit
                            </span>
                            <span className="text-gray-900">
                              ${order.securityDeposit}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm font-medium border-t border-gray-200 pt-2 mt-2">
                            <span className="text-gray-900">Total</span>
                            <span className="text-gray-900">
                              ${order.totalAmount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                      <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        <Truck className="h-5 w-5 mr-2 text-gray-500" />
                        Track Delivery
                      </button>
                      <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        <Clock className="h-5 w-5 mr-2 text-gray-500" />
                        Extend Rental
                      </button>
                      {order.status.toLowerCase() === "processing" && (
                        <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
