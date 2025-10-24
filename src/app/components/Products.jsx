"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { ShoppingCart, Heart, Star, Eye } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addToBasket } from "@/redux/slices/basketSlice";
import { addToFavourite } from "@/redux/slices/favoriteSlice";

export default function Products() {
    const [categories, setCategories] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch()
    const state = useSelector(state => state.basket.items)
    useEffect(() => {
        console.log("basket: ", state)
    }, [state])

    // Kategoriyalarni olish
    const requestByCategory = async () => {
        try {
            const response = await axios.get("https://dummyjson.com/products/category-list");
            setCategories(response.data);
        } catch (e) {
            console.error("Error fetching categories:", e);
        }
    };

    // Birinchi marta render bo'lganda kategoriyalarni olish
    useEffect(() => {
        requestByCategory();
    }, []);

    // Kategoriyalar kelgach, har bir category bo'yicha mahsulot olish
    useEffect(() => {
        if (categories.length > 0) {
            const fetchProducts = async () => {
                try {
                    const allProducts = [];

                    for (const item of categories) {
                        const res = await axios.get(`https://dummyjson.com/products/category/${item}`);
                        allProducts.push({
                            category: item,
                            products: res.data.products,
                        });
                    }

                    setData(allProducts);
                    setLoading(false);
                } catch (err) {
                    console.error("Error fetching products by category:", err);
                    setLoading(false);
                }
            };

            fetchProducts();
        }
    }, [categories]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    const calculateDiscountedPrice = (price, discountPercentage) => {
        return price - (price * discountPercentage / 100);
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            stars.push(<Star key={i} className="w-4 h-4 fill-warning text-warning" />);
        }

        if (hasHalfStar) {
            stars.push(<Star key="half" className="w-4 h-4 fill-warning/50 text-warning" />);
        }

        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-base-300" />);
        }

        return stars;
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="text-center">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                    <p className="mt-4 text-lg">Loading products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-[95%] text-xs mx-auto mt-5 bg-base-100 min-h-screen">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-primary mb-2">Our Products</h1>
                <p className="text-base-content/70">Discover amazing products across all categories</p>
            </div>

            {data.map((block, index) => (
                <div key={index} className="mb-16">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-bold text-primary capitalize">
                            {block.category.replace(/-/g, ' ')}
                        </h2>
                        <div className="badge badge-outline badge-lg">
                            {block.products.length} items
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                        {block.products.slice(0, 5).map((product) => {
                            const discountedPrice = calculateDiscountedPrice(product.price, product.discountPercentage);

                            return (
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
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}