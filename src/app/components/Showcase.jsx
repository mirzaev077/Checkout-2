"use client";

import { useState, useEffect } from 'react';
import { Navigation, Pagination, Scrollbar, A11y, Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import Image from 'next/image';

// Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

export default function Showcase() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch products and apply filters
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        // Fetch products from DummyJSON
        const response = await fetch('https://dummyjson.com/products?limit=50');
        const data = await response.json();
        
        // Filter methods applied
        const filteredProducts = data.products
          .filter(product => product.discountPercentage > 15) // Filter: discount > 15%
          .filter(product => product.rating >= 4.0) // Filter: high rated products
          .filter(product => product.stock > 20) // Filter: good stock availability
          .sort((a, b) => b.discountPercentage - a.discountPercentage) // Sort by highest discount
          .slice(0, 6); // Limit to 6 products for header showcase
        
        setProducts(filteredProducts);
        console.log('Filtered products:', filteredProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateDiscountedPrice = (price, discountPercentage) => {
    return price - (price * discountPercentage / 100);
  };

  if (loading) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-base-200 rounded-lg">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="w-full h-96 py-5 flex items-center justify-center bg-base-200 rounded-lg">
        <p className="text-lg text-base-content/70">No featured products available</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Swiper
        modules={[Navigation, Pagination, Scrollbar, A11y, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ 
          clickable: true,
          dynamicBullets: true
        }}
        scrollbar={{ draggable: true }}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true
        }}
        loop={true}
        onSwiper={(swiper) => console.log('Header swiper initialized:', swiper)}
        className='h-96 w-full max-w-[98%] mx-auto rounded-lg shadow-xl overflow-hidden [&_.swiper-button-next]:!text-primary [&_.swiper-button-prev]:!text-primary [&_.swiper-button-next:after]:!text-primary [&_.swiper-button-prev:after]:!text-primary [&_.swiper-pagination-bullet]:!bg-primary [&_.swiper-pagination-bullet-active]:!bg-primary [&_.swiper-scrollbar-thumb]:!bg-primary'
        onSlideChange={() => console.log('slide change')}
      >
        {products.map((product) => {
          const discountedPrice = calculateDiscountedPrice(product.price, product.discountPercentage);
          
          return (
            <SwiperSlide key={product.id}>
              <div className="relative h-full w-full">
                {/* Background Image */}
                <div className="absolute inset-0">a
                  <Image
                    src={product.thumbnail}
                    alt={product.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-black/40"></div>
                </div>

                {/* Content Overlay */}
                <div className="relative h-full flex items-center justify-center text-center text-white z-10">
                  <div className="max-w-2xl px-6">
                    {/* Discount Badge */}
                    <div className="inline-flex items-center gap-2 mb-4">
                      <div className="badge badge-error badge-lg text-white font-bold animate-pulse">
                        {Math.round(product.discountPercentage)}% OFF
                      </div>
                      <div className="badge badge-success badge-lg">
                        ⭐ {product.rating} Rating
                      </div>
                    </div>

                    {/* Brand */}
                    <div className="text-sm font-semibold uppercase tracking-wider text-accent mb-2">
                      {product.brand}
                    </div>

                    {/* Product Title */}
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                      {product.title}
                    </h1>

                    {/* Description */}
                    <p className="text-lg md:text-xl mb-6 text-base-100/90 max-w-lg mx-auto">
                      {product.description}
                    </p>

                    {/* Price Section */}
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <div className="text-2xl md:text-3xl font-bold text-warning">
                        {formatPrice(discountedPrice)}
                      </div>
                      <div className="text-lg text-base-100/70 line-through">
                        {formatPrice(product.price)}
                      </div>
                      <div className="text-lg text-success font-semibold">
                        Save {formatPrice(product.price - discountedPrice)}
                      </div>
                    </div>

                    {/* Stock Info */}
                    <div className="mb-6">
                      <div className="badge badge-warning badge-lg">
                        {product.stock} items in stock
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <button className="btn btn-primary btn-lg">
                        Shop Now
                      </button>
                      <button className="btn btn-outline btn-lg text-white border-white hover:bg-white hover:text-base-content">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>

                {/* Category Tag */}
                <div className="absolute top-4 left-4 z-20">
                  <div className="badge badge-info badge-lg capitalize">
                    {product.category.replace('-', ' ')}
                  </div>
                </div>

                {/* Stock Status */}
                <div className="absolute top-4 right-4 z-20">
                  <div className={`badge badge-lg ${
                    product.stock > 50 ? 'badge-success' : 
                    product.stock > 20 ? 'badge-warning' : 'badge-error'
                  }`}>
                    {product.stock > 50 ? 'In Stock' : 
                     product.stock > 20 ? 'Limited Stock' : 'Low Stock'}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Filter Info Banner */}
      <div className="mt-4 p-3 bg-base-200 rounded-lg">
        <div className="text-center text-sm text-base-content/70">
          <span className="font-semibold">Featured Products:</span> 
          {' '}High-rated items with 15%+ discounts and good availability
          {' '}({products.length} products found)
        </div>
      </div>
    </div>
  );
}