import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Download,
  Upload,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { RentalContract } from "../types";

const Checkout: React.FC = () => {
  const { cart, createOrder } = useApp();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [contractGenerated, setContractGenerated] = useState(false);

  const [personalInfo, setPersonalInfo] = useState({
    phone: user?.phone || "",
    address: user?.address || "",
    idNumber: user?.idNumber || "",
  });

  const cartTotal = cart.reduce((total, item) => total + item.totalPrice, 0);
  const totalDeposit = cart.reduce(
    (total, item) => total + item.securityDeposit,
    0
  );
  const grandTotal = cartTotal + totalDeposit;

  const handlePersonalInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !personalInfo.phone ||
      !personalInfo.address ||
      !personalInfo.idNumber
    ) {
      alert("Please fill in all required fields");
      return;
    }

    // Update user profile
    updateUser(personalInfo);
    setStep(2);
  };

  const generateContract = () => {
    setContractGenerated(true);
    // Simulate contract generation
    setTimeout(() => {
      const contractContent = `
FURNITURE RENTAL AGREEMENT

Customer Information:
Name: ${user?.name}
Email: ${user?.email}
Phone: ${personalInfo.phone}
Address: ${personalInfo.address}
ID Number: ${personalInfo.idNumber}

Rental Items:
${cart
  .map(
    (item) => `
- ${item.furniture.name}
  Duration: ${item.duration} weeks
  Weekly Rate: $${item.furniture.price}
  Total: $${item.totalPrice}
`
  )
  .join("")}

Total Amount: $${cartTotal}
Security Deposit: $${totalDeposit}
Grand Total: $${grandTotal}

Terms and Conditions:
1. Minimum rental period: 1 week
2. Maximum rental period: 52 weeks
3. Security deposit: 15% of rental value
4. Late fee: 2% per week
5. Early return: No refund
6. Damage/loss: Customer responsible

By signing this contract, you agree to the terms and conditions.

Date: ${new Date().toLocaleDateString()}
      `;

      const blob = new Blob([contractContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rental-contract-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);

      setStep(3);
    }, 1000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setContractFile(e.target.files[0]);
    }
  };

  const handleContractSubmit = () => {
    if (!contractFile) {
      alert("Please upload your signed contract");
      return;
    }
    setStep(4);
  };

  const handlePayment = async () => {
    setLoading(true);

    try {
      // Validate cart has items
      if (cart.length === 0) {
        throw new Error("Your cart is empty");
      }

      // Prepare items in the correct format
      const items = cart.map((item) => ({
        furniture: { id: item.furniture.id },
        quantity: 1,
        startDate: item.startDate,
        endDate: item.endDate,
      }));

      
      const payload = {
        order: {
          deliveryDate: cart[0].startDate,
          pickupDate: cart[0].endDate, 
        },
        items: items,
      };

      console.log("Sending order data:", payload);

      // Create order - you'll need to adjust your createOrder function
      const orderId = await createOrder(payload, user!.id);

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      navigate(`/order-confirmation/${orderId}`);
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        `Payment failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your rental order</p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            {[
              { step: 1, title: "Personal Info", active: step >= 1 },
              { step: 2, title: "Contract", active: step >= 2 },
              { step: 3, title: "Upload", active: step >= 3 },
              { step: 4, title: "Payment", active: step >= 4 },
            ].map((s, index) => (
              <div key={s.step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    s.active
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {s.step}
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    s.active ? "text-blue-600" : "text-gray-500"
                  }`}
                >
                  {s.title}
                </span>
                {index < 3 && (
                  <div
                    className={`w-12 h-0.5 mx-4 ${
                      step > s.step ? "bg-blue-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Personal Information
                </h2>
                <form onSubmit={handlePersonalInfoSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={personalInfo.phone}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address *
                    </label>
                    <textarea
                      value={personalInfo.address}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          address: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ID Number *
                    </label>
                    <input
                      type="text"
                      value={personalInfo.idNumber}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          idNumber: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Continue
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Rental Contract
                </h2>
                <div className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
                      <p className="text-sm text-yellow-800">
                        A rental contract will be generated with your details
                        and rental items.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-medium text-gray-900">
                      Contract will include:
                    </h3>
                    <ul className="space-y-1 text-sm text-gray-600">
                      <li>• Your personal information</li>
                      <li>• Rental items and duration</li>
                      <li>• Pricing and payment terms</li>
                      <li>• Terms and conditions</li>
                      <li>• Security deposit details</li>
                    </ul>
                  </div>

                  <button
                    onClick={generateContract}
                    disabled={contractGenerated}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <Download className="h-5 w-5 mr-2" />
                    {contractGenerated
                      ? "Contract Downloaded"
                      : "Generate & Download Contract"}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Upload Signed Contract
                </h2>
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-blue-600 mr-2" />
                      <p className="text-sm text-blue-800">
                        Please sign the downloaded contract and upload it here.
                      </p>
                    </div>
                  </div>

                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="contract-upload"
                    />
                    <label
                      htmlFor="contract-upload"
                      className="cursor-pointer flex flex-col items-center space-y-2"
                    >
                      <Upload className="h-8 w-8 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        Click to upload signed contract
                      </span>
                      <span className="text-xs text-gray-500">
                        PDF, JPG, PNG files accepted
                      </span>
                    </label>
                  </div>

                  {contractFile && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-800">
                        File uploaded: {contractFile.name}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleContractSubmit}
                    disabled={!contractFile}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Payment Information
                </h2>
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-green-600 mr-2" />
                      <p className="text-sm text-green-800">
                        Contract uploaded and verified successfully!
                      </p>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">
                      Payment Method
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="demo-payment"
                          name="payment"
                          defaultChecked
                          className="mr-2"
                        />
                        <label
                          htmlFor="demo-payment"
                          className="text-sm text-gray-700"
                        >
                          Demo Payment (Simulation)
                        </label>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    {loading ? "Processing Payment..." : `Pay $${grandTotal}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.furniture.name} ({item.duration}w)
                    </span>
                    <span className="font-medium">${item.totalPrice}</span>
                  </div>
                ))}

                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">${cartTotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Security Deposit</span>
                    <span className="font-medium">${totalDeposit}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${grandTotal}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
