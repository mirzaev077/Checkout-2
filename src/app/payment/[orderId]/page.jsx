'use client';

import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CreditCard, Shield, Lock, Sparkles } from 'lucide-react';

// Stripe public key
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

// Card element component
function PaymentForm({ orderId, clientSecret, orderItems, total }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showToast, setShowToast] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    zipCode: ''
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006';

  const toast = {
    success: (msg) => setShowToast({ show: true, message: msg, type: 'success' }),
    error: (msg) => setShowToast({ show: true, message: msg, type: 'error' }),
    loading: (msg) => setShowToast({ show: true, message: msg, type: 'loading' })
  };

  useEffect(() => {
    if (showToast.show) {
      const timer = setTimeout(() => {
        setShowToast({ show: false, message: '', type: '' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast.show]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

 const handlePayment = async (e) => {
  e.preventDefault();

  if (!stripe || !elements) {
    toast.error('Stripe not loaded');
    return;
  }

  // Validate form
  if (!formData.firstName || !formData.lastName || !formData.email) {
    toast.error('Iltimos barcha maydonlarni to\'ldiring');
    return;
  }

  setIsProcessing(true);
  setErrorMessage('');

  try {
    toast.loading('To\'lov jarayonida...');

    const { paymentIntent, error } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
        billing_details: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          address: {
            line1: formData.address,
            city: formData.city,
            postal_code: formData.zipCode
          }
        }
      }
    });

    if (error) {
      console.error('Payment error:', error);
      setErrorMessage(error.message);
      toast.error('To\'lov xatosi: ' + error.message);
      setIsProcessing(false);
      return;
    }

    console.log('✅ PaymentIntent status:', paymentIntent.status);

    if (paymentIntent.status === 'succeeded') {
      toast.success('✅ To\'lov muvaffaqiyatli amalga oshdi!');
      
      // ✅ Backend'ga order statusini yangilovchi so'rov
      try {
        const updateResponse = await fetch(`${API_URL}/orders/${orderId}`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            status: 'paid',
            customerEmail: formData.email,
            billingDetails: {
              firstName: formData.firstName,
              lastName: formData.lastName,
              address: formData.address,
              city: formData.city,
              zipCode: formData.zipCode
            }
          })
        });

        if (!updateResponse.ok) {
          console.warn('⚠️ Order status update failed, but payment succeeded');
        } else {
          const updateData = await updateResponse.json();
          console.log('✅ Order status updated:', updateData);
        }
      } catch (updateErr) {
        console.warn('⚠️ Order update error (payment still succeeded):', updateErr);
      }

      // Success sahifasiga yo'naltirish
      setTimeout(() => {
        window.location.href = `/success?orderId=${orderId}&amount=${(total / 100).toFixed(2)}`;
      }, 1500);

    } else if (paymentIntent.status === 'requires_action') {
      toast.error('3D Secure authentication kerak');
      setIsProcessing(false);
    } else if (paymentIntent.status === 'processing') {
      toast.loading('To\'lov qayta ishlanmoqda...');
      
      // Polling - statusni tekshirish
      let attempts = 0;
      const maxAttempts = 10;
      
      const checkStatus = setInterval(async () => {
        attempts++;
        
        try {
          const orderResponse = await fetch(`${API_URL}/orders/${orderId}`);
          const orderData = await orderResponse.json();
          
          if (orderData.paymentIntent?.status === 'succeeded') {
            clearInterval(checkStatus);
            toast.success('✅ To\'lov muvaffaqiyatli amalga oshdi!');
            
            setTimeout(() => {
              window.location.href = `/success?orderId=${orderId}`;
            }, 1500);
          } else if (attempts >= maxAttempts) {
            clearInterval(checkStatus);
            toast.error('To\'lov juda uzoq vaqt olmoqda');
            setIsProcessing(false);
          }
        } catch (err) {
          console.error('Status check error:', err);
        }
      }, 2000); // Har 2 sekundda tekshirish
      
    } else {
      toast.error('To\'lov bajarilmadi. Status: ' + paymentIntent.status);
      setIsProcessing(false);
    }
    
  } catch (error) {
    console.error('Payment error:', error);
    toast.error('Xato: ' + error.message);
    setIsProcessing(false);
  }
};

  return (
    <div className="min-h-screen bg-black text-white">
      {showToast.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          showToast.type === 'success' ? 'bg-green-500' : 
          showToast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
        }`}>
          {showToast.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-12 text-center">Xavfsiz To\'lov</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Buyurtma
              </h2>

              <div className="space-y-4 mb-6">
                {orderItems?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-400">{item.title}</span>
                    <span className="font-bold">${(item.price * item.quantity / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-gray-700 mb-6"></div>

              <div className="flex justify-between items-center text-2xl font-bold">
                <span>Jami</span>
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  ${(total / 100).toFixed(2)}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm text-gray-400">
                <Shield className="w-4 h-4 text-green-400" />
                <span>256-bit SSL Encrypted</span>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                To\'lov Ma'lumotlari
              </h2>

              <form onSubmit={handlePayment} className="space-y-6">
                {/* Personal Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Ism</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                      placeholder="John"
                      disabled={isProcessing}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Familiya</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                      placeholder="Doe"
                      disabled={isProcessing}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                    placeholder="john@example.com"
                    disabled={isProcessing}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Manzil</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                    placeholder="123 Main St"
                    disabled={isProcessing}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Shahar</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                      placeholder="New York"
                      disabled={isProcessing}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">ZIP Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                      placeholder="10001"
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                {/* ✅ Stripe CardElement - XAVFSIZ */}
                <div>
                  <label className="block text-sm font-medium mb-2">Karta Ma'lumotlari</label>
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg focus-within:border-purple-500 transition-colors">
                    <CardElement
                      options={{
                        style: {
                          base: {
                            fontSize: '16px',
                            color: '#ffffff',
                            '::placeholder': {
                              color: '#9ca3af',
                            },
                          },
                          invalid: {
                            color: '#ef4444',
                          },
                        },
                      }}
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isProcessing || !stripe}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Yuklanmoqda...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      ${(total / 100).toFixed(2)} To'lash
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-gray-400">
                  Sizning to'lov ma'lumotlari xavfsiz va shifrlangan
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main component
export default function PaymentPage() {
  const [orderId, setOrderId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5006';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      const id = pathParts[pathParts.length - 1];
      const secret = new URLSearchParams(window.location.search).get('clientSecret');
      
      setOrderId(id);
      setClientSecret(secret);

      // Fetch order details
      if (id) {
        fetch(`${API_URL}/orders/${id}`)
          .then(res => res.json())
          .then(data => {
            setOrderData(data.order);
            setLoading(false);
          })
          .catch(err => {
            console.error('Order fetch error:', err);
            setLoading(false);
          });
      }
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-700 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p>Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!orderId || !clientSecret || !orderData) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400">Notug'ri to'lov sessiyasi</p>
        </div>
      </div>
    );
  }

  const total = orderData.amount;
  const items = orderData.items || [];

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PaymentForm 
        orderId={orderId} 
        clientSecret={clientSecret}
        orderItems={items}
        total={total}
      />
    </Elements>
  );
}