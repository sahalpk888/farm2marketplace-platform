import { useState } from "react";

const categoryData = {
  Vegetables: ["Tomato", "Potato", "Onion", "Carrot", "Cabbage", "Spinach", "Brinjal", "Bitter Gourd", "Drumstick", "Lady Finger"],
  Fruits: ["Apple", "Orange", "Mango", "Banana", "Grapes", "Papaya", "Watermelon", "Pomegranate", "Guava", "Pineapple"],
  Electronics: ["Mobile Phone", "Laptop", "Tablet", "Headphones", "Charger", "Power Bank", "Smart Watch", "Speaker", "Camera", "TV"],
  Dairy: ["Milk", "Curd", "Butter", "Paneer", "Cheese", "Ghee", "Cream", "Lassi"],
  Grains: ["Rice", "Wheat", "Maize", "Barley", "Oats", "Millet", "Sorghum", "Quinoa"],
  Spices: ["Chilli", "Turmeric", "Cumin", "Coriander", "Pepper", "Cardamom", "Cloves", "Cinnamon"],
};

const categoryIcons = {
  Vegetables: "🥦",
  Fruits: "🍎",
  Electronics: "📱",
  Dairy: "🥛",
  Grains: "🌾",
  Spices: "🌶️",
};

const navItems = [
  { label: "Add product", icon: "➕", key: "add" },
  { label: "Manage product", icon: "📋", key: "manage" },
  { label: "Order", icon: "🛒", key: "order" },
  { label: "History", icon: "🕐", key: "history" },
  { label: "Chat", icon: "💬", key: "chat" },
  { label: "Settings", icon: "⚙️", key: "settings" },
];

const locations = [
  "Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata",
  "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow",
  "Kochi", "Coimbatore", "Nagpur", "Indore", "Bhopal",
];

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </div>
  );
}

export default function AddProductPage() {
  const [activeNav, setActiveNav] = useState("add");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");
  const [pricePerUnit, setPricePerUnit] = useState("");
  const [location, setLocation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setSubCategory("");
    setErrors((e) => ({ ...e, category: "", subCategory: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!category) newErrors.category = "Please select a category.";
    if (!subCategory) newErrors.subCategory = "Please select a product.";
    if (!quantity || isNaN(quantity) || Number(quantity) <= 0) newErrors.quantity = "Enter a valid quantity.";
    if (!pricePerUnit || isNaN(pricePerUnit) || Number(pricePerUnit) <= 0) newErrors.pricePerUnit = "Enter a valid price.";
    if (!location) newErrors.location = "Please select a location.";
    return newErrors;
  };

  const handleSubmit = () => {
    
    setSubmitted(true);
  };

  const handleReset = () => {
    setCategory(""); setSubCategory(""); setQuantity("");
    setUnit("kg"); setPricePerUnit(""); setLocation("");
    setErrors({}); setSubmitted(false);
  };

  return (
    <div className="flex  h-screen w-screen overflow-hidden bg-gray-100 font-sans">

      

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Add New Listing</h2>
            <p className="text-sm text-gray-400 mt-0.5">Fill in the details to list your product</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Welcome back, Seller 👋</span>
          </div>
        </header>

        {/* Scrollable body */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-8">

          {submitted ? (
            /* ── Success ── */
            <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-md p-10 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-2xl font-extrabold text-gray-900 mb-2">Listing Added!</h3>
              <p className="text-gray-500 mb-6">Your product is now live on Seller.in</p>
              <div className="bg-gray-50 rounded-xl p-5 text-left mb-6">
                <SummaryRow label="Category" value={`${categoryIcons[category]} ${category}`} />
                <SummaryRow label="Product" value={subCategory} />
                <SummaryRow label="Quantity" value={`${quantity} ${unit}`} />
                <SummaryRow label="Rate" value={`₹${pricePerUnit} / ${unit}`} />
                <SummaryRow label="Location" value={`📍 ${location}`} />
              </div>
              <button onClick={handleReset} className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors">
                + Add Another Product
              </button>
            </div>
          ) : (
            /* ── Form ── */
            <div className="grid grid-cols-3 gap-6 h-full">

              {/* Left: Steps 1 & 2 */}
              <div className="col-span-3 space-y-6">

                {/* Step 1 — Category */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="w-7 h-7 rounded-full bg-green-600 text-white text-sm font-bold flex items-center justify-center">1</span>
                    <h3 className="text-base font-bold text-gray-800">Select Category</h3>
                  </div>
                  <div className="grid grid-cols-6 gap-3">
                    {Object.keys(categoryData).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => handleCategoryChange(cat)}
                        className={`flex flex-col items-center gap-2 py-5 px-2 rounded-2xl border-2 transition-all cursor-pointer
                          ${category === cat
                            ? "border-green-500 bg-green-50 shadow-sm"
                            : "border-gray-200 bg-gray-50 hover:border-green-300 hover:bg-green-50"
                          }`}
                      >
                        <span className="text-3xl">{categoryIcons[cat]}</span>
                        <span className="text-xs font-semibold text-gray-700 text-center leading-tight">{cat}</span>
                      </button>
                    ))}
                  </div>
                  {errors.category && <p className="text-red-500 text-xs mt-3">{errors.category}</p>}
                </div>

                {/* Step 2 — Sub-category */}
                <div className={`bg-white rounded-2xl shadow-sm p-6 transition-opacity ${category ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className={`w-7 h-7 rounded-full text-white text-sm font-bold flex items-center justify-center ${category ? "bg-green-600" : "bg-gray-300"}`}>2</span>
                    <h3 className="text-base font-bold text-gray-800">
                      Select Product
                      {category && <span className="text-green-600 font-normal ml-2 text-sm">({category})</span>}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(category ? categoryData[category] : []).map((item) => (
                      <button
                        key={item}
                        onClick={() => {
                          setSubCategory(item);
                          setErrors((e) => ({ ...e, subCategory: "" }));
                        }}
                        className={`px-5 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer
                          ${subCategory === item
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-700"
                          }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  {errors.subCategory && <p className="text-red-500 text-xs mt-3">{errors.subCategory}</p>}
                </div>


                  {/* Right: Step 3 — Details */}
                  <div className="col-span-1">
                <div className={`bg-white rounded-2xl shadow-sm p-6 sticky top-0 transition-opacity ${subCategory ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className={`w-7 h-7 rounded-full text-white text-sm font-bold flex items-center justify-center ${subCategory ? "bg-green-600" : "bg-gray-300"}`}>3</span>
                    <h3 className="text-base font-bold text-gray-800">Product Details</h3>
                  </div>

                  {/* Selected badge */}
                  {subCategory && (
                    <div className="mb-5 flex items-center gap-2 px-3 py-2 bg-green-50 rounded-xl border border-green-100">
                      <span className="text-xl">{categoryIcons[category]}</span>
                      <span className="text-sm font-semibold text-green-800">{subCategory}</span>
                    </div>
                  )}

                  {/* Quantity */}
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Quantity</label>
                    <div className="flex">
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 50"
                        value={quantity}
                        onChange={(e) => { setQuantity(e.target.value); setErrors((err) => ({ ...err, quantity: "" })); }}
                        className="flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-gray-300 rounded-l-xl text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      />
                      <select
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className="px-2 py-2.5 border border-gray-300 rounded-r-xl bg-gray-50 text-xs font-semibold text-gray-600 focus:outline-none cursor-pointer"
                      >
                        <option>kg</option>
                        <option>g</option>
                        <option>litre</option>
                        <option>piece</option>
                        <option>dozen</option>
                      </select>
                    </div>
                    {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                  </div>

                  {/* Rate */}
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Rate (per {unit})</label>
                    <div className="flex">
                      <span className="flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-sm font-bold text-gray-600">₹</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 40"
                        value={pricePerUnit}
                        onChange={(e) => { setPricePerUnit(e.target.value); setErrors((err) => ({ ...err, pricePerUnit: "" })); }}
                        className="flex-1 min-w-0 px-3 py-2.5 border border-gray-300 rounded-r-xl text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      />
                    </div>
                    {errors.pricePerUnit && <p className="text-red-500 text-xs mt-1">{errors.pricePerUnit}</p>}
                  </div>

                  {/* Location */}
                  <div className="mb-5">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">📍 Location</label>
                    <select
                      value={location}
                      onChange={(e) => { setLocation(e.target.value); setErrors((err) => ({ ...err, location: "" })); }}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 cursor-pointer"
                    >
                      <option value="">— Select city —</option>
                      {locations.map((loc) => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                    {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
                  </div>

                  {/* Live preview */}
                  {quantity && pricePerUnit && (
                    <div className="mb-5 px-3 py-3 bg-green-50 border border-green-200 rounded-xl">
                      <p className="text-xs font-semibold text-green-700 leading-relaxed">
                        {categoryIcons[category]} {subCategory}<br />
                        {quantity} {unit} &nbsp;·&nbsp; ₹{pricePerUnit}/{unit}
                        {location && <><br />📍 {location}</>}
                      </p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    onClick={handleSubmit}
                    disabled={!(category && subCategory)}
                    className={`w-full py-3 rounded-xl text-sm font-bold transition-all
                      ${category && subCategory
                        ? "bg-green-600 hover:bg-green-700 text-white shadow-md cursor-pointer"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                  >
                    🚀 List on Seller.in
                  </button>
                </div>
              </div>

              </div>

            
              

            </div>
          )}
        </main>
      </div>
    </div>
  );
}