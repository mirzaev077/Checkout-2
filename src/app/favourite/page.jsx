"use client";
import Link from "next/link";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useEffect } from "react";

export default function Favourite() {
    const dispatch = useDispatch()
    const items = useSelector((state) => state.products?.items || [])
   useEffect(() => {
       console.log("FAVOURITE", items);
     }, [items]);
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-4">
                            <Link href={"/"} className="flex items-center text-gray-600 hover:text-gray-900 transition-colors">
                                <ArrowLeft className="w-5 h-5 mr-2" />
                                Continue Shopping
                            </Link>
                        </div>
                        <div className="flex items-center space-x-2">
                            <ShoppingCart className="w-6 h-6 text-gray-600" />
                            <span className="text-lg font-semibold text-gray-900">Shopping Cart</span>
                            <span className="bg-indigo-600 text-white text-sm rounded-full px-2 py-1">
                                {items.length}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className='mb-5 font-semibold text-[24px]'>Here is your basket list</h1>
                {items.length === 0 ? (
                    <div className="text-center py-16">
                        <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
                        <p className="text-gray-600 mb-8">Add some items to get started</p>
                        <button className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-8">
                             <div key={product.id} className="card bg-base-200 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group">
                                    {/* Image Container */}
                                    <figure className="relative overflow-hidden">
                                        <Image
                                            src={product.thumbnail}
                                            alt={product.title}
                                            width={300}
                                            height={200}
                                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                        />

                                        {/* Discount Badge */}
                                        {product.discountPercentage > 0 && (
                                            <div className="badge badge-error absolute top-3 left-3 text-white font-semibold">
                                                -{Math.round(product.discountPercentage)}%
                                            </div>
                                        )}

                                        {/* Stock Status */}
                                        <div className={`badge absolute top-3 right-3 ${product.stock > 50 ? 'badge-success' :
                                            product.stock > 10 ? 'badge-warning' : 'badge-error'
                                            }`}>
                                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                                        </div>

                                        {/* Hover Actions */}
                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                                            <button className="btn btn-circle btn-sm bg-white/90 hover:bg-white border-none">
                                                <Eye className="w-4 h-4 text-base-content" />
                                            </button>
                                            <button onClick={() => dispatch(addToFavourite(product))} className="btn btn-circle btn-sm bg-white/90 hover:bg-white border-none">
                                                <Heart className="w-4 h-4 text-error" />
                                            </button>
                                        </div>
                                    </figure>

                                    {/* Card Body */}
                                    <div className="card-body p-4">
                                        {/* Brand */}
                                        <div className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">
                                            {product.brand}
                                        </div>

                                        {/* Title */}
                                        <h3 className="card-title text-base font-semibold line-clamp-2 mb-2">
                                            {product.title}
                                        </h3>

                                        {/* Rating */}
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="flex items-center">
                                                {renderStars(product.rating)}
                                            </div>
                                            <span className="text-sm text-base-content/70">
                                                ({product.rating})
                                            </span>
                                        </div>

                                        {/* Description */}
                                        <p className="text-sm text-base-content/70 line-clamp-2 mb-4">
                                            {product.description}
                                        </p>

                                        {/* Price Section */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-primary">
                                                    {formatPrice(discountedPrice)}
                                                </span>
                                                {product.discountPercentage > 0 && (
                                                    <span className="text-sm text-base-content/50 line-through">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="card-actions justify-between items-center">
                                            
                                            <button
                                                className="btn btn-primary flex-1 gap-2"
                                                disabled={product.stock === 0}
                                                onClick={() => dispatch(addToBasket(product))}
                                            >
                                                <ShoppingCart className="w-4 h-4" />
                                                Add to Cart
                                            </button>
                                        </div>

                                        {/* Additional Info */}
                                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-base-300">
                                            <span className="text-xs text-base-content/60">
                                                {product.shippingInformation}
                                            </span>
                                            <span className="text-xs text-base-content/60">
                                                SKU: {product.sku}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-4">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-gray-700">
                                        <span>Subtotal ({items.length} items)</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-700">
                                        <span>Shipping</span>
                                        <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-700">
                                        <span>Tax</span>
                                        <span>${tax.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                                        <span className="text-xl font-bold text-gray-900">Total</span>
                                        <span className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</span>
                                    </div>
                                </div>

                                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition">
                                    Proceed to Checkout
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}