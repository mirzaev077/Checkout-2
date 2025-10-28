"use client";
import React, { useEffect, useState } from 'react';
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToBasket, removeBasket, removeAll, updateQuantity } from '@/redux/slices/basketSlice';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from 'next/navigation';

export default function BasketPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const items = useSelector((state) => state.basket?.items || []);
  
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "mirzayevabdulaziz188@gmail.com",
    phone: ""
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("Savatdagi mahsulotlar:", items);
  }, [items]);

  // To'lov summasini hisoblash
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 29.99;
  const tax = subtotal * 0.0875;
  const total = subtotal + shipping + tax;

  const handleCustomerInfoChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // ✅ YANGI FUNKSIYA - "/create-order" ga chaqiruv qiladi
  const handleCheckout = async () => {
    try {
      setLoading(true);

      // Ma'lumot tekshiruvi
      if (!customerInfo.name || !customerInfo.email) {
        toast.error("Iltimos ismingiz va emailingizni kiriting");
        setLoading(false);
        return;
      }

      if (!items || items.length === 0) {
        toast.error("Savatda mahsulot yo'q");
        setLoading(false);
        return;
      }

      // ✅ MUHIM: Har bir mahsulotning o'z narxini yuboring, TOTAL EMAS
      const orderData = {
        items: items.map(item => ({
          title: item.title || item.name,
          price: item.price,  // ✅ Individual narx, total emas
          quantity: item.quantity || 1
        })),
        customerEmail: customerInfo.email
      };

      console.log('Order ma\'lumoti yuborilmoqda:', orderData);

      // ✅ "/create-order" ga chaqiruv (YANGI ENDPOINT)
      const orderResponse = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-orders`, 
        orderData
      );

      console.log("jonkaaa:", orderResponse);
      
      console.log(`${process.env.NEXT_PUBLIC_API_URL}/create-orders`)
      const { orderId, clientSecret, paymentIntentId } = orderResponse.data;

      console.log('✅ Order yaratildi:', {
        orderId,
        clientSecret,
        paymentIntentId
      });

      toast.success('Order yaratildi! To\'lov sahifasiga o\'tilmoqda...');

      // ✅ Payment sahifasiga o'tadi (clientSecret bilan)
      router.push(`/payment/${orderId}?clientSecret=${clientSecret}`);

      // Savatni tozalash (ixtiyoriy)
      // dispatch(removeAll());

      // Customer ma'lumotlarini qayta o'rnatish
      setCustomerInfo(prev => ({
        ...prev,
        name: "",
        phone: ""
      }));

    } catch (err) {
      console.error('Checkout xatosi:', err);
      if (err.response?.data?.error) {
        toast.error("Xato: " + err.response.data.error);
      } else if (err.message.includes('Network')) {
        toast.error("Internet xatosi. Server localhost:5006 da ishlaydimi?");
      } else {
        toast.error("Checkout amalga oshmadi: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href={"/"} className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Xaridni davom ettirish
            </Link>
            <div className="flex items-center space-x-2">
              <ShoppingCart className="w-6 h-6 text-gray-600" />
              <span className="text-lg font-semibold text-gray-900">Savat</span>
              <span className="bg-indigo-600 text-white text-sm rounded-full px-2 py-1">
                {items.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className='mb-5 font-semibold text-[24px]'>Sizning savatdagi mahsulotlar</h1>
        
        {items.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Savat bo'sh</h2>
            <p className="text-gray-600 mb-8">Mahsulot qo'shib boshlang</p>
            <Link href="/" className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700">
              Xarid qilishni boshlash
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Savatdagi mahsulotlar */}
            <div className="lg:col-span-8">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Mahsulotlar ({items.length})
                  </h2>
                </div>

                <div className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <div key={item.id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-start space-x-4">
                        {/* Rasm */}
                        <Image 
                          width={100} 
                          height={100} 
                          alt={item.title} 
                          className="object-cover rounded-xl" 
                          src={item.thumbnail} 
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-lg font-medium text-gray-900">
                                {item.title}
                              </h3>
                              <p className="text-sm text-gray-600">{item.variant}</p>
                              <p className="text-xs text-gray-500 mt-1">{item.category}</p>
                            </div>
                            <button
                              onClick={() => dispatch(removeBasket(item.id))}
                              className="text-gray-400 hover:text-red-500 p-2"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-4">
                            {/* Miqdor boshqaruvi */}
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => dispatch(updateQuantity({ 
                                  id: item.id, 
                                  quantity: Math.max(1, item.quantity - 1) 
                                }))}
                                className="size-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-indigo-500"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="text-sm font-semibold w-8 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => dispatch(updateQuantity({ 
                                  id: item.id, 
                                  quantity: item.quantity + 1 
                                }))}
                                className="size-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-indigo-500"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Narx */}
                            <div className="text-right">
                              <div className="text-xl font-bold text-gray-900">
                                ${(item.price * item.quantity).toFixed(2)}
                              </div>
                              <div className="text-sm text-gray-600">
                                ${item.price.toFixed(2)} har bir dona
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Buyurtma xulosasi */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Buyurtma xulosasi</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-700">
                    <span>Jami ({items.length} dona)</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Yetkazib berish</span>
                    <span>{shipping === 0 ? 'BEPUL' : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Soliq (8.75%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-900">Jami to'lov</span>
                    <span className="text-2xl font-bold text-indigo-600">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Mijoz ma'lumotlari */}
                <div className="space-y-4 mb-6 border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Mijoz ma'lumotlari
                  </h3>

                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      To'liq ism *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={customerInfo.name}
                      onChange={handleCustomerInfoChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="Ismingizni kiriting"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={customerInfo.email}
                      onChange={handleCustomerInfoChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="Email kirit ing"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Telefon raqami
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={customerInfo.phone}
                      onChange={handleCustomerInfoChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      placeholder="Telefon raqamingiz"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* ✅ YANGI TUGMA - handleCheckout ga chaqiruv */}
                <button
                  onClick={handleCheckout}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={!customerInfo.name || !customerInfo.email || items.length === 0 || loading}
                >
                  {loading ? 'Yuklanmoqda...' : 'To\'lov sahifasiga o\'tish'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}