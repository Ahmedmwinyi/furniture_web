/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Package,
  Users,
  FileText,
  Star,
  Truck,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  DollarSign,
  FileBarChart,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { FurnitureItem, Order, RentalContract, Review, User } from "../../types";
import { addFurniture, deleteFurniture, getAvailableFurniture, getOrders, getPendingReviews, getReviewsForFurniture, getUser, getUsersByRole, updateFurniture, updateUser } from "../../services/api";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    furniture,
    setFurniture,
    orders,
    setOrders,
    contracts,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    userCount: getUser.length,
    activeOrders: getOrders.length,
    inventoryCount: getReviewsForFurniture.length,
    revenue: 0,
  });
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [pendingReviews, setPendingReviews] = useState<Review[]>([]);
  const [newItem, setNewItem] = useState<Omit<FurnitureItem, "id">>({
    name: "",
    description: "",
    price: 0,
    category: "",
    style: "",
    material: "",
    color: "",
    dimensions: "",
    images: [],
    available: true,
    rating: 0,
    reviews: 0,
  });

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        if (!user?.email) return;

        const [users, activeOrders, furnitureItems] = await Promise.all([
          getUsersByRole("CUSTOMER", user.email),
          getOrders(user.email).then(
            (orders) => orders.filter((o) => o.status === "DELIVERED").length
          ),
          getAvailableFurniture(),
        ]);

        const revenue = orders.reduce(
          (sum, order) => sum + order.totalAmount,
          0
        );

        console.log(revenue)
        console.log(orders);
        console.log(contracts);


        setStats({
          userCount: users.length,
          activeOrders,
          inventoryCount: furnitureItems.length,
          revenue,
        });
      } catch (error) {
        console.error("Failed to load stats:", error);
      }
    };
    loadStats();
  }, [user?.email, orders]);

  const addFurnitureItem = async (item: Omit<FurnitureItem, "id">) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      const newItem = await addFurniture(item, user.email);
      // Refresh furniture list
      const items = await getAvailableFurniture();
      setFurniture(items);
      return newItem;
    } catch (error) {
      console.error("Failed to add furniture:", error);
      throw error;
    }
  };

  const updateFurnitureItem = async (
    id: string,
    updates: Partial<FurnitureItem>
  ) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      const updatedItem = await updateFurniture(id, updates, user.email);
      // Refresh furniture list
      const items = await getAvailableFurniture();
      setFurniture(items);
      return updatedItem;
    } catch (error) {
      console.error("Failed to update furniture:", error);
      throw error;
    }
  };

  const deleteFurnitureItem = async (id: string) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      await deleteFurniture(id, user.email);
      // Refresh furniture list
      const items = await getAvailableFurniture();
      setFurniture(items);
    } catch (error) {
      console.error("Failed to delete furniture:", error);
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      await updateOrderStatus(orderId, newStatus);
      // Refresh orders
      const updatedOrders = await getOrders(user.email);
      setOrders(updatedOrders);
    } catch (error) {
      console.error("Failed to update order status:", error);
      throw error;
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      await updateUser(userId, { role: newRole }, user.email);
      // Refresh users list
      const users = await getUsersByRole("CUSTOMER", user.email);
      const admins = await getUsersByRole("ADMIN", user.email);
      setAllUsers([...users, ...admins]);
    } catch (error) {
      console.error("Failed to update user role:", error);
      throw error;
    }
  };

  const approveReview = async (reviewId: string) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      await approveReview(reviewId);
      // Refresh reviews
      const updatedReviews = await getPendingReviews();
      setPendingReviews(updatedReviews);
    } catch (error) {
      console.error("Failed to approve review:", error);
      throw error;
    }
  };

  const rejectReview = async (reviewId: string) => {
    if (!user?.email) throw new Error("Not authenticated");
    try {
      await approveReview(reviewId);
      // Refresh reviews
      const updatedReviews = await getPendingReviews();
      setPendingReviews(updatedReviews);
    } catch (error) {
      console.error("Failed to reject review:", error);
      throw error;
    }
  };

  // Load users and reviews when those tabs are active
  useEffect(() => {
    const loadData = async () => {
      if (!user?.email) return;

      try {
        if (activeTab === "users") {
          const [customers, admins] = await Promise.all([
            getUsersByRole("CUSTOMER", user.email),
            getUsersByRole("ADMIN", user.email),
          ]);
          setAllUsers([...customers, ...admins]);
        }

        if (activeTab === "reviews") {
          const pending = await getPendingReviews();
          setPendingReviews(pending);

          console.log(pending)
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      }
    };

    loadData();
  }, [activeTab, user?.email]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardTab stats={stats} orders={orders} />;
      case "inventory":
        return (
          <InventoryTab
            furniture={furniture}
            onAdd={addFurnitureItem}
            onUpdate={updateFurnitureItem}
            onDelete={deleteFurnitureItem}
            newItem={newItem}
            setNewItem={setNewItem}
          />
        );
      case "users":
        return <UsersTab users={allUsers} onUpdateRole={updateUserRole} />;
      case "orders":
        return <OrdersTab orders={orders} onUpdateStatus={updateOrderStatus} />;
      case "reviews":
        return (
          <ReviewsTab
            reviews={pendingReviews}
            onApprove={approveReview}
            onReject={rejectReview}
          />
        );
      case "deliveries":
        return <DeliveriesTab contracts={contracts} />;
      case "reports":
        return <ReportsTab />;
      default:
        return <DashboardTab stats={stats} orders={orders} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="text-sm text-gray-500">
            Logged in as: <span className="font-medium">{user?.email}</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="w-full md:w-64 bg-white rounded-lg shadow p-4">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "dashboard"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <LayoutDashboard className="mr-3 h-5 w-5" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab("inventory")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "inventory"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Package className="mr-3 h-5 w-5" />
                Inventory
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "users"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Users className="mr-3 h-5 w-5" />
                Users
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "orders"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <FileText className="mr-3 h-5 w-5" />
                Orders
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "reviews"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Star className="mr-3 h-5 w-5" />
                Reviews
              </button>
              <button
                onClick={() => setActiveTab("deliveries")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "deliveries"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Truck className="mr-3 h-5 w-5" />
                Deliveries
              </button>
              <button
                onClick={() => setActiveTab("reports")}
                className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "reports"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <FileBarChart className="mr-3 h-5 w-5" />
                Reports
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
};


// Tab Components (remain the same as in your original file)
const DashboardTab: React.FC<{ stats: any; orders: any[] }> = ({
  stats,
  orders,
}) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Users"
          value={stats.userCount}
          icon={<Users className="h-6 w-6" />}
          color="blue"
        />
        <StatCard
          title="Total Delivered"
          value={stats.activeOrders}
          icon={<FileText className="h-6 w-6" />}
          color="green"
        />
        <StatCard
          title="Inventory Items"
          value={stats.inventoryCount}
          icon={<Package className="h-6 w-6" />}
          color="purple"
        />
        <StatCard
          title="Total Revenue"
          value={`${stats.revenue}`}
          icon={<DollarSign className="h-6 w-6" />}
          color="yellow"
        />
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-medium mb-4">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.customer?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    TZS {order.totalAmount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        order.status === "DELIVERED"
                          ? "bg-green-100 text-green-800"
                          : order.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-800"
                          : order.status === "RETURNED"
                          ? "bg-orange-100 text-orange-800"
                          : order.status === "CANCELLED"
                          ? "bg-red-100 text-red-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const InventoryTab: React.FC<{
  furniture: FurnitureItem[];
  onAdd: (item: Omit<FurnitureItem, "id">) => Promise<FurnitureItem>;
  onUpdate: (id: string, updates: Partial<FurnitureItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  newItem: Omit<FurnitureItem, "id">;
  setNewItem: React.Dispatch<React.SetStateAction<Omit<FurnitureItem, "id">>>;
}> = ({ furniture, onAdd, onUpdate, onDelete, newItem, setNewItem }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<Partial<FurnitureItem>>({});
  const [imageUrls, setImageUrls] = useState<string>("");
  const [editImageUrls, setEditImageUrls] = useState<string>("");

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const itemToAdd = {
        ...newItem,
        images: imageUrls
          .split(",")
          .map((url) => url.trim())
          .filter((url) => url),
        rating: 0,
        reviews: 0,
      };
      await onAdd(itemToAdd);
      setIsAdding(false);
      setNewItem({
        name: "",
        description: "",
        price: 0,
        category: "",
        style: "",
        material: "",
        color: "",
        dimensions: "",
        images: [],
        available: true,
        rating: 0,
        reviews: 0,
      });
      setImageUrls("");
    } catch (error) {
      console.error("Failed to add item:", error);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const updates = {
        ...editItem,
        images: editImageUrls
          .split(",")
          .map((url) => url.trim())
          .filter((url) => url),
      };
      await onUpdate(id, updates);
      setEditingId(null);
      setEditItem({});
      setEditImageUrls("");
    } catch (error) {
      console.error("Failed to update item:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Inventory Management</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </button>
      </div>

      {isAdding && (
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4">Add New Furniture Item</h3>
          <form onSubmit={handleAddSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name*
                </label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category*
                </label>
                <input
                  type="text"
                  value={newItem.category}
                  onChange={(e) =>
                    setNewItem({ ...newItem, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Style*
                </label>
                <input
                  type="text"
                  value={newItem.style}
                  onChange={(e) =>
                    setNewItem({ ...newItem, style: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price*
                </label>
                <input
                  type="number"
                  value={newItem.price || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, price: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Material
                </label>
                <input
                  type="text"
                  value={newItem.material || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, material: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color
                </label>
                <input
                  type="text"
                  value={newItem.color || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, color: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dimensions
                </label>
                <input
                  type="text"
                  value={newItem.dimensions || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, dimensions: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image URLs (comma separated)
                </label>
                <input
                  type="text"
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newItem.description || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Availability
                </label>
                <select
                  value={newItem.available ? "true" : "false"}
                  onChange={(e) =>
                    setNewItem({
                      ...newItem,
                      available: e.target.value === "true",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 border border-gray-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Save Item
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Style
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {furniture.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap">{item.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === item.id ? (
                    <input
                      type="text"
                      value={editItem.name || item.name}
                      onChange={(e) =>
                        setEditItem({ ...editItem, name: e.target.value })
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    />
                  ) : (
                    <div className="text-sm font-medium text-gray-900">
                      {item.name}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === item.id ? (
                    <input
                      type="text"
                      value={editItem.category || item.category}
                      onChange={(e) =>
                        setEditItem({ ...editItem, category: e.target.value })
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    />
                  ) : (
                    <div className="text-sm text-gray-500 capitalize">
                      {item.category}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === item.id ? (
                    <input
                      type="text"
                      value={editItem.style || item.style}
                      onChange={(e) =>
                        setEditItem({ ...editItem, style: e.target.value })
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    />
                  ) : (
                    <div className="text-sm text-gray-500 capitalize">
                      {item.style}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === item.id ? (
                    <input
                      type="number"
                      value={editItem.price || item.price}
                      onChange={(e) =>
                        setEditItem({
                          ...editItem,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                      step="0.01"
                      min="0"
                    />
                  ) : (
                    <div className="text-sm text-gray-500">
                      ${item.price.toFixed(2)}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === item.id ? (
                    <select
                      value={
                        editItem.available !== undefined
                          ? editItem.available.toString()
                          : item.available.toString()
                      }
                      onChange={(e) =>
                        setEditItem({
                          ...editItem,
                          available: e.target.value === "true",
                        })
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    >
                      <option value="true">Available</option>
                      <option value="false">Unavailable</option>
                    </select>
                  ) : (
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.available
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {item.available ? "Available" : "Unavailable"}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {editingId === item.id ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleUpdate(item.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditItem({});
                          setEditImageUrls("");
                        }}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setEditingId(item.id);
                          setEditItem({});
                          setEditImageUrls(item.images.join(", "));
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    yellow: "bg-yellow-100 text-yellow-600",
    red: "bg-red-100 text-red-600",
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>{icon}</div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
};

const UsersTab: React.FC<{
  users: User[];
  onUpdateRole: (userId: string, newRole: string) => Promise<void>;
}> = ({ users, onUpdateRole }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState("");

  const handleRoleUpdate = async (userId: string) => {
    try {
      await onUpdateRole(userId, newRole);
      setEditingId(null);
    } catch (error) {
      console.error("Failed to update user role:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">User Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Current Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {user.idNumber}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.name || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                  {editingId === user.id ? (
                    <select
                      value={newRole || user.role}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  ) : (
                    user.role.toLowerCase()
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {editingId === user.id ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRoleUpdate(user.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setNewRole("");
                        }}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(user.id);
                        setNewRole(user.role);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const OrdersTab: React.FC<{
  orders: Order[];
  onUpdateStatus: (orderId: string, newStatus: string) => Promise<void>;
}> = ({ orders, onUpdateStatus }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState("");

  const handleStatusUpdate = async (orderId: string) => {
    try {
      await onUpdateStatus(orderId, newStatus);
      setEditingId(null);
    } catch (error) {
      console.error("Failed to update order status:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Order Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.customer.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingId === order.id ? (
                    <select
                      value={newStatus || order.status}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded-md"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="RETURNED">Returned</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  ) : (
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        order.status === "DELIVERED"
                          ? "bg-green-100 text-green-800"
                          : order.status === "CANCELLED"
                          ? "bg-red-100 text-red-800"
                          : order.status === "PENDING"
                          ? "bg-orange-100 text-orange-800"
                          : order.status === "RETURNED"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {editingId === order.id ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleStatusUpdate(order.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setNewStatus("");
                        }}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(order.id);
                        setNewStatus(order.status);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ReviewsTab: React.FC<{
  reviews: Review[];
  onApprove: (reviewId: string) => Promise<void>;
  onReject: (reviewId: string) => Promise<void>;
}> = ({ reviews, onApprove, onReject }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Pending Reviews</h2>
      {reviews.length === 0 ? (
        <p className="text-gray-500">No pending reviews to approve.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{review.customerId}</h3>
                  <div className="flex items-center mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-gray-600">{review.comment}</p>
                  <p className="mt-2 text-sm text-gray-500">
                    For: {review.furnitureId}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onApprove(review.id)}
                    className="bg-green-100 text-green-700 p-2 rounded-full hover:bg-green-200"
                  >
                    <Check className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => onReject(review.id)}
                    className="bg-red-100 text-red-700 p-2 rounded-full hover:bg-red-200"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const DeliveriesTab: React.FC<{ contracts: RentalContract[] }> = ({
  contracts,
}) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Delivery Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contract ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created At
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contracts.map((contract) => (
              <tr key={contract.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {contract.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {contract.customer.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      contract.status === "SIGNED"
                        ? "bg-green-100 text-green-800"
                        : contract.status === "PENDING"
                        ? "bg-orange-100 text-orange-800"
                        : contract.status === "CANCELLED"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {contract.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${contract.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(contract.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ReportsTab: React.FC = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState<string>("sales");
  const [dateRange, setDateRange] = useState<{
    start: string;
    end: string;
  }>({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchReportData = async () => {
    if (!user?.email) return;

    try {
      setIsGenerating(true);
      setError(null);

      let data;
      const startDate = new Date(dateRange.start).toISOString();
      const endDate = new Date(dateRange.end).toISOString();

      switch (reportType) {
        case "sales":
          data = await getOrders(user.email);
          // Filter orders by date range
          data = data.filter((order: Order) => {
            const orderDate = new Date(order.createdAt);
            return (
              orderDate >= new Date(startDate) && orderDate <= new Date(endDate)
            );
          });
          break;

        case "inventory":
          data = await getAvailableFurniture();
          break;

        case "users":
          const customers = await getUsersByRole("CUSTOMER", user.email);
          const admins = await getUsersByRole("ADMIN", user.email);
          data = [...customers, ...admins];
          break;

        case "deliveries":
          data = await getAllContracts();
          // Filter contracts by date range
          data = data.filter((contract: RentalContract) => {
            const contractDate = new Date(contract.createdAt);
            return (
              contractDate >= new Date(startDate) &&
              contractDate <= new Date(endDate)
            );
          });
          break;

        default:
          throw new Error("Invalid report type");
      }

      setReportData(data);
      return data;
    } catch (err) {
      setError("Failed to fetch report data. Please try again.");
      console.error("Error fetching report data:", err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const generatePDF = async () => {
    if (!reportData || !user?.email) return;

    try {
      setIsGenerating(true);
      setError(null);

      // Dynamically import jsPDF and autoTable
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;

      // Initialize jsPDF with proper settings
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Add title and metadata
      doc.setProperties({
        title: `${reportType} Report`,
        subject: `Generated ${new Date().toLocaleDateString()}`,
        author: user.email,
      });

      // Set default font
      doc.setFont("helvetica");
      doc.setFontSize(16);
      doc.setTextColor(40);

      // Add title
      doc.text(
        `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`,
        15,
        20
      );

      // Add subtitle with date range
      doc.setFontSize(10);
      doc.text(`Date Range: ${dateRange.start} to ${dateRange.end}`, 15, 27);

      // Prepare table data based on report type
      let columns = [];
      let rows = [];

      switch (reportType) {
        case "sales":
          columns = [
            { header: "Order ID", dataKey: "id" },
            { header: "Customer", dataKey: "customerId" },
            { header: "Amount (TZS)", dataKey: "totalAmount" },
            { header: "Status", dataKey: "status" },
            { header: "Date", dataKey: "createdAt" },
          ];
          rows = reportData.map((order: Order) => ({
            ...order,
            totalAmount: `TZS ${order.totalAmount.toFixed(2)}`,
            createdAt: new Date(order.createdAt).toLocaleDateString(),
          }));
          break;

        case "inventory":
          columns = [
            { header: "ID", dataKey: "id" },
            { header: "Name", dataKey: "name" },
            { header: "Category", dataKey: "category" },
            { header: "Price (TZS)", dataKey: "price" },
            { header: "Status", dataKey: "available" },
          ];
          rows = reportData.map((item: FurnitureItem) => ({
            ...item,
            price: `TZS ${item.price}`,
            available: item.available ? "Available" : "Unavailable",
          }));
          break;

        case "users":
          columns = [
            { header: "ID", dataKey: "idNumber" },
            { header: "Email", dataKey: "email" },
            { header: "Name", dataKey: "name" },
            { header: "Role", dataKey: "role" },
            { header: "Verified", dataKey: "verified" },
          ];
          rows = reportData.map((user: User) => ({
            ...user,
            idNumber: user.idNumber || "N/A",
            name: user.name || "N/A",
            verified: user.verified ? "Yes" : "No",
          }));
          break;

        case "deliveries":
          columns = [
            { header: "Contract ID", dataKey: "id" },
            { header: "Customer", dataKey: "customerId" },
            { header: "Amount (TZS)", dataKey: "totalAmount" },
            { header: "Status", dataKey: "status" },
            { header: "Date", dataKey: "createdAt" },
          ];
          rows = reportData.map((contract: RentalContract) => ({
            ...contract,
            totalAmount: `TZS ${contract.totalAmount.toFixed(2)}`,
            createdAt: new Date(contract.createdAt).toLocaleDateString(),
          }));
          break;
      }

      // Generate the table
      autoTable(doc, {
        head: [columns.map((col) => col.header)],
        body: rows.map((row) => columns.map((col) => row[col.dataKey])),
        startY: 35,
        margin: { left: 15 },
        styles: {
          fontSize: 9,
          cellPadding: 3,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [51, 122, 183],
          textColor: 255,
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [240, 240, 240],
        },
      });

      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount} • Generated ${new Date().toLocaleString()}`,
          105,
          287,
          { align: "center" }
        );
      }

      // Save the PDF
      doc.save(
        `${reportType}-report-${new Date().toISOString().split("T")[0]}.pdf`
      );
    } catch (err) {
      setError("Failed to generate PDF. Please try again.");
      console.error("Detailed PDF generation error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateReport = async () => {
    const data = await fetchReportData();
    if (data) {
      await generatePDF();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Report Generation</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4">Report Options</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="sales">Sales Report</option>
                <option value="inventory">Inventory Report</option>
                <option value="users">User Activity Report</option>
                <option value="deliveries">Delivery Report</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4">Preview</h3>
          <div className="bg-white p-4 rounded border border-gray-200 h-full">
            {reportData ? (
              <div className="overflow-auto max-h-64">
                <h4 className="font-medium mb-2">
                  {reportType.charAt(0).toUpperCase() + reportType.slice(1)}{" "}
                  Report
                </h4>
                <p className="text-sm text-gray-500 mb-4">
                  {new Date(dateRange.start).toLocaleDateString()} -{" "}
                  {new Date(dateRange.end).toLocaleDateString()}
                </p>

                {reportType === "sales" && (
                  <div className="text-sm">
                    <p className="font-medium">
                      Total Orders: {reportData.length}
                    </p>
                    <p className="font-medium">
                      Total Revenue: TZS{" "}
                      {reportData
                        .reduce(
                          (sum: number, order: Order) =>
                            sum + order.totalAmount,
                          0
                        )
                        .toFixed(2)}
                    </p>
                  </div>
                )}

                {reportType === "inventory" && (
                  <div className="text-sm">
                    <p className="font-medium">
                      Total Items: {reportData.length}
                    </p>
                    <p className="font-medium">
                      Available:{" "}
                      {
                        reportData.filter(
                          (item: FurnitureItem) => item.available
                        ).length
                      }
                    </p>
                  </div>
                )}

                {reportType === "users" && (
                  <div className="text-sm">
                    <p className="font-medium">
                      Total Users: {reportData.length}
                    </p>
                    <p className="font-medium">
                      Customers:{" "}
                      {
                        reportData.filter(
                          (user: User) => user.role === "CUSTOMER"
                        ).length
                      }
                    </p>
                    <p className="font-medium">
                      Admins:{" "}
                      {
                        reportData.filter((user: User) => user.role === "ADMIN")
                          .length
                      }
                    </p>
                  </div>
                )}

                {reportType === "deliveries" && (
                  <div className="text-sm">
                    <p className="font-medium">
                      Total Contracts: {reportData.length}
                    </p>
                    <p className="font-medium">
                      Signed:{" "}
                      {
                        reportData.filter(
                          (contract: RentalContract) =>
                            contract.status === "SIGNED"
                        ).length
                      }
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center h-full flex items-center justify-center">
                <p className="text-gray-500">No data preview available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className={`bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center ${
            isGenerating ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isGenerating ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <FileBarChart className="h-5 w-5 mr-2" />
              Generate PDF Report
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
