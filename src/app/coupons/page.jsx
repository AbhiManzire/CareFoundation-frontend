"use client";
import { useState, useEffect } from "react";
import { couponService } from "@/services/couponService";
import { BiGift, BiTime, BiCheckCircle, BiSearch } from "react-icons/bi";
import { FaTag, FaPercent, FaFilter } from "react-icons/fa";
import Link from "next/link";
import toast from "react-hot-toast";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        setIsLoading(true);
        const params = {
          limit: 50,
          status: 'active',
          isPublic: true
        };
        if (selectedCategory !== 'all') {
          params.category = selectedCategory;
        }
        if (selectedType !== 'all') {
          params.type = selectedType;
        }
        const response = await couponService.getCoupons(params);
        setCoupons(response.data || []);
      } catch (error) {
        console.error("Failed to load coupons:", error);
        toast.error("Failed to load coupons");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCoupons();
  }, [selectedCategory, selectedType]);

  const formatCouponValue = (coupon) => {
    if (coupon.value?.percentage) {
      return `${coupon.value.percentage}% OFF`;
    }
    if (coupon.value?.amount) {
      return `₹${coupon.value.amount.toLocaleString('en-IN')}`;
    }
    return 'Special Offer';
  };

  const getDaysRemaining = (endDate) => {
    if (!endDate) return 0;
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = 
      coupon.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.partner?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const categories = ['all', 'food', 'medical', 'education', 'transport', 'clothing', 'other'];
  const types = ['all', 'discount', 'cashback', 'free_item', 'service'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BiGift className="text-5xl" />
            <h1 className="text-4xl md:text-5xl font-extrabold">
              Available Coupons & Offers
            </h1>
          </div>
          <p className="text-lg md:text-xl text-green-50 max-w-3xl mx-auto">
            Explore exclusive discounts and offers from our trusted partners. Redeem these coupons at partner locations.
          </p>
          <div className="mt-4 w-32 h-1 bg-white mx-auto rounded-full" />
        </div>
      </section>

      {/* Filters Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <BiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type="text"
                  placeholder="Search coupons by name, code, or partner..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="md:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="all">All Categories</option>
                {categories.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1).replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="md:w-48">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="all">All Types</option>
                {types.filter(t => t !== 'all').map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Coupons Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="text-center py-16">
            <BiGift className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-700 mb-2">No Coupons Found</h3>
            <p className="text-gray-500">
              {searchTerm || selectedCategory !== 'all' || selectedType !== 'all'
                ? "Try adjusting your filters"
                : "No active coupons available at the moment"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCoupons.map((coupon) => {
              const daysRemaining = getDaysRemaining(coupon.validity?.endDate);
              const isExpiringSoon = daysRemaining <= 7 && daysRemaining > 0;

              return (
                <div
                  key={coupon._id}
                  className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-green-500"
                >
                  {/* Coupon Header */}
                  <div className="bg-gradient-to-r from-green-500 to-blue-500 p-4 text-white">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FaTag className="text-xl" />
                        <span className="font-bold text-lg">{coupon.code}</span>
                      </div>
                      {coupon.partner && (
                        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                          {coupon.partner.name}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold">{coupon.title}</h3>
                  </div>

                  {/* Coupon Body */}
                  <div className="p-6">
                    {/* Value Display */}
                    <div className="text-center mb-4">
                      <div className="inline-block bg-gradient-to-r from-green-100 to-blue-100 rounded-lg px-6 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {coupon.value?.percentage ? (
                            <FaPercent className="text-green-600 text-2xl" />
                          ) : (
                            <BiGift className="text-green-600 text-2xl" />
                          )}
                          <span className="text-3xl font-bold text-green-600">
                            {formatCouponValue(coupon)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    {coupon.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {coupon.description}
                      </p>
                    )}

                    {/* Category & Type */}
                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                      {coupon.category && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {coupon.category.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      )}
                      {coupon.type && (
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {coupon.type.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>

                    {/* Validity Info */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <BiTime className="text-green-600" />
                        <span>
                          {daysRemaining > 0 ? (
                            <span className={isExpiringSoon ? "text-orange-600 font-semibold" : ""}>
                              {daysRemaining} days remaining
                            </span>
                          ) : (
                            <span className="text-red-600">Expired</span>
                          )}
                        </span>
                      </div>
                      {coupon.usage && !coupon.usage.isUnlimited && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <BiCheckCircle className="text-blue-600" />
                          <span>
                            {coupon.usage.maxUses - (coupon.usage.usedCount || 0)} uses left
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Partner Info */}
                    {coupon.partner && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Available at:</p>
                        <p className="font-semibold text-gray-800">{coupon.partner.name}</p>
                        {coupon.partner.businessType && (
                          <p className="text-xs text-gray-600">{coupon.partner.businessType}</p>
                        )}
                      </div>
                    )}

                    {/* Action Button */}
                    <Link
                      href={`/redeem-coupon?code=${coupon.code}`}
                      className="block w-full bg-gradient-to-r from-green-500 to-blue-500 text-white text-center font-semibold py-3 px-6 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105"
                    >
                      Redeem Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

