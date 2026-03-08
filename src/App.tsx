import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, MapPin, Phone, User, ShoppingBag, CheckCircle2, Plus, Minus, Trash2 } from 'lucide-react';
import emailjs from '@emailjs/browser';

// Import local assets
import logoImg from './assets/logo.jpg';
import caneleImg1 from './assets/Canele.webp';
import caneleImg2 from './assets/Caneles-7.jpg';

const PRODUCTS = [
  {
    id: 1,
    name: "Canalé Trà Bá Tước",
    basePrice: 25000,
    promoPrice: 89000, // Price for 4
    promoQty: 4,
    image: caneleImg2
  },
  {
    id: 2,
    name: "Canalé Vani",
    basePrice: 23000,
    promoPrice: 84000, // Price for 4
    promoQty: 4,
    image: caneleImg1
  },
];

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  
  // State for customer info
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: '',
    note: ''
  });

  // State for cart items
  const [cart, setCart] = useState([
    { productId: PRODUCTS[0].id, quantity: 1 }
  ]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % PRODUCTS.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + PRODUCTS.length) % PRODUCTS.length);
  };

  useEffect(() => {
    // Slower slideshow: 8 seconds
    const timer = setInterval(nextSlide, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCustomerInfo({ ...customerInfo, [e.target.name]: e.target.value });
  };

  // Cart operations
  const addCartItem = () => {
    // Find a product not currently in cart, or just default to the first one
    const availableProducts = PRODUCTS.filter(p => !cart.some(item => item.productId === p.id));
    const newProductId = availableProducts.length > 0 ? availableProducts[0].id : PRODUCTS[0].id;
    
    setCart([...cart, { productId: newProductId, quantity: 1 }]);
  };

  const removeCartItem = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const updateCartItemProduct = (index: number, productId: number) => {
    const newCart = [...cart];
    newCart[index].productId = productId;
    setCart(newCart);
  };

  const updateCartItemQuantity = (index: number, delta: number) => {
    const newCart = [...cart];
    const newQuantity = newCart[index].quantity + delta;
    if (newQuantity >= 1) {
      newCart[index].quantity = newQuantity;
      setCart(newCart);
    }
  };

  // Calculate price for a single item based on rules
  const calculateItemTotal = (productId: number, quantity: number) => {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return 0;

    if (product.promoQty && product.promoPrice) {
      const promoSets = Math.floor(quantity / product.promoQty);
      const remaining = quantity % product.promoQty;
      return (promoSets * product.promoPrice) + (remaining * product.basePrice);
    }
    return quantity * product.basePrice;
  };

  const totalAmount = cart.reduce((sum, item) => sum + calculateItemTotal(item.productId, item.quantity), 0);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Vui lòng chọn ít nhất 1 sản phẩm!");
      return;
    }
    setIsConfirmModalOpen(true);
  };

  const handleFinalConfirm = async () => {
    setIsConfirmModalOpen(false);
    setIsSending(true);

    try {
      // Prepare order details for email
      const orderDetails = cart.map(item => {
        const product = PRODUCTS.find(p => p.id === item.productId);
        return `${product?.name} x ${item.quantity} (${formatPrice(calculateItemTotal(item.productId, item.quantity))})`;
      }).join('\n');

      const templateParams = {
        to_email: 'htran5655@gmail.com',
        from_name: customerInfo.name,
        phone: customerInfo.phone,
        address: customerInfo.address,
        order_details: orderDetails,
        total_amount: formatPrice(totalAmount),
        note: customerInfo.note
      };

      // Using provided IDs
      await emailjs.send('service_b4ytbgo', 'template_3fsju9p', templateParams, 'CyBpIyv6FiXqhthxY');
      
      console.log("Sending order to htran5655@gmail.com:", templateParams);
      
      // Simulate success
      await new Promise(resolve => setTimeout(resolve, 1500));

      setIsSubmitted(true);
      setIsSending(false);
      
      setTimeout(() => {
        setIsSubmitted(false);
        setCustomerInfo({
          name: '',
          phone: '',
          address: '',
          note: ''
        });
        setCart([{ productId: PRODUCTS[0].id, quantity: 1 }]);
      }, 4000);
    } catch (error) {
      console.error("Failed to send order:", error);
      alert("Có lỗi xảy ra khi gửi đơn hàng. Vui lòng thử lại sau!");
      setIsSending(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans text-white bg-stone-900">
      {/* Full Screen Background Slider */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={PRODUCTS[currentIndex].image}
            alt={PRODUCTS[currentIndex].name}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
      </div>

      {/* Brand Logo & Name - Horizontal alignment */}
      <div className="relative md:absolute top-0 left-0 w-full z-30 flex flex-row items-center justify-center md:justify-start md:top-10 md:left-10 p-6 md:p-0 gap-4">
        <div className="w-14 h-14 md:w-20 md:h-20 bg-white rounded-full p-1 shadow-xl border-2 border-[#f27d26] flex items-center justify-center overflow-hidden shrink-0">
          <img 
            src={logoImg} 
            alt="Thôm Logo" 
            className="w-full h-full object-contain rounded-full"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://api.dicebear.com/7.x/bottts/svg?seed=ThomBakery&backgroundColor=ffffff";
            }}
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-4xl font-serif font-bold tracking-wider text-white drop-shadow-md leading-none">THÔM</h1>
          <span className="text-[8px] md:text-xs uppercase tracking-[0.3em] text-[#f27d26] font-bold drop-shadow-sm mt-1">Tiệm Bánh Thủ Công</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-20 min-h-screen w-full flex flex-col md:flex-row items-center justify-center md:justify-between px-6 py-8 md:px-16 lg:px-24 gap-8">
        
        {/* Left Side - Hidden on Mobile */}
        <div className="hidden md:flex w-full md:w-1/2 flex-col justify-center">
          <div className="min-h-[280px] flex flex-col justify-center">
            <motion.div
              key={`info-${currentIndex}`}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mb-8"
            >
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif font-medium mb-4 drop-shadow-lg leading-tight">{PRODUCTS[currentIndex].name}</h2>
              <div className="flex flex-col gap-1">
                <p className="text-2xl md:text-3xl font-light text-[#f27d26] drop-shadow-md font-serif italic">
                  {formatPrice(PRODUCTS[currentIndex].basePrice)}
                </p>
                {PRODUCTS[currentIndex].promoPrice && (
                  <p className="text-sm md:text-base text-white/80 font-medium bg-[#f27d26]/20 px-3 py-1 rounded-full w-fit border border-[#f27d26]/30">
                    Ưu đãi: {formatPrice(PRODUCTS[currentIndex].promoPrice)} / {PRODUCTS[currentIndex].promoQty} cái
                  </p>
                )}
              </div>
            </motion.div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-6">
            <div className="flex gap-3">
              <button 
                onClick={prevSlide}
                className="p-3 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-[#f27d26] transition-all border border-white/20 hover:border-[#f27d26] shadow-lg"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={nextSlide}
                className="p-3 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-[#f27d26] transition-all border border-white/20 hover:border-[#f27d26] shadow-lg"
              >
                <ChevronRight size={24} />
              </button>
            </div>
            
            {/* Indicators */}
            <div className="flex gap-2">
              {PRODUCTS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentIndex ? 'bg-[#f27d26] w-8' : 'bg-white/40 w-4 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-auto max-w-md shrink-0">
          <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl md:max-h-[85vh] md:overflow-y-auto custom-scrollbar">
            <div className="mb-6 text-center md:text-left">
              <h1 className="text-2xl md:text-3xl font-serif font-semibold mb-2 text-white">Đặt Bánh Ngay</h1>
              <p className="text-white/60 text-sm">Thưởng thức hương vị thơm ngon từ bếp nhà Thôm.</p>
            </div>

            <AnimatePresence>
              {isSubmitted && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-6 overflow-hidden"
                >
                  <div className="p-4 bg-[#f27d26]/20 text-white rounded-xl border border-[#f27d26]/30 text-sm flex items-start gap-3 backdrop-blur-md">
                    <CheckCircle2 size={20} className="text-[#f27d26] shrink-0 mt-0.5" />
                    <p><strong>Cảm ơn bạn đã ủng hộ Thôm!</strong><br/>Đơn hàng đã được gửi tới email htran5655@gmail.com. Chúng mình sẽ gọi lại sớm nhé.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Customer Info */}
              <div className="space-y-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User size={18} className="text-white/40" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    required
                    value={customerInfo.name}
                    onChange={handleCustomerChange}
                    className="block w-full pl-11 pr-4 py-3 border border-white/10 rounded-xl bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-[#f27d26]/50 focus:border-[#f27d26]/50 transition-all outline-none text-sm text-white placeholder:text-white/30"
                    placeholder="Họ và tên"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Phone size={18} className="text-white/40" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={customerInfo.phone}
                    onChange={handleCustomerChange}
                    className="block w-full pl-11 pr-4 py-3 border border-white/10 rounded-xl bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-[#f27d26]/50 focus:border-[#f27d26]/50 transition-all outline-none text-sm text-white placeholder:text-white/30"
                    placeholder="Số điện thoại"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <MapPin size={18} className="text-white/40" />
                  </div>
                  <input
                    type="text"
                    name="address"
                    required
                    value={customerInfo.address}
                    onChange={handleCustomerChange}
                    className="block w-full pl-11 pr-4 py-3 border border-white/10 rounded-xl bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-[#f27d26]/50 focus:border-[#f27d26]/50 transition-all outline-none text-sm text-white placeholder:text-white/30"
                    placeholder="Địa chỉ giao hàng"
                  />
                </div>
              </div>

              <div className="h-px w-full bg-white/10 my-4" />

              {/* Cart Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-white/80">Sản phẩm đã chọn</span>
                  {cart.length < PRODUCTS.length && (
                    <button 
                      type="button" 
                      onClick={addCartItem}
                      className="text-xs flex items-center gap-1 text-[#f27d26] hover:text-white transition-all bg-[#f27d26]/10 hover:bg-[#f27d26] px-2 py-1 rounded-lg border border-[#f27d26]/20"
                    >
                      <Plus size={14} /> Thêm món
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {cart.map((item, index) => (
                    <motion.div 
                      key={`cart-item-${index}`}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex flex-col gap-2 bg-white/5 p-3 rounded-xl border border-white/10"
                    >
                      <div className="flex gap-2 items-center">
                        {/* Product Select */}
                        <div className="flex-1 relative">
                          <select
                            value={item.productId}
                            onChange={(e) => updateCartItemProduct(index, parseInt(e.target.value))}
                            className="block w-full pl-3 pr-8 py-2 bg-transparent outline-none appearance-none text-sm text-white [&>option]:text-stone-900 cursor-pointer"
                          >
                            {PRODUCTS.map(p => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                          <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                            <ChevronRight size={14} className="text-white/30 rotate-90" />
                          </div>
                        </div>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center bg-white/5 rounded-lg border border-white/10">
                          <button 
                            type="button"
                            onClick={() => updateCartItemQuantity(index, -1)}
                            className="p-2 text-white/50 hover:text-[#f27d26] transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                          <button 
                            type="button"
                            onClick={() => updateCartItemQuantity(index, 1)}
                            className="p-2 text-white/50 hover:text-[#f27d26] transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        {/* Remove Button */}
                        {cart.length > 1 && (
                          <button 
                            type="button"
                            onClick={() => removeCartItem(index)}
                            className="p-2 text-red-400/50 hover:text-red-400 transition-colors ml-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <div className="flex justify-end">
                        <span className="text-xs text-[#f27d26] font-medium">
                          Tạm tính: {formatPrice(calculateItemTotal(item.productId, item.quantity))}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="h-px w-full bg-white/10 my-4" />

              {/* Total Summary */}
              <div className="flex justify-between items-center px-2">
                <div className="flex flex-col">
                  <span className="text-sm text-white/60">Tạm tính:</span>
                  <span className="text-[10px] text-white/40 italic">(Không bao gồm phí Ship)</span>
                </div>
                <span className="text-xl font-bold text-[#f27d26]">{formatPrice(totalAmount)}</span>
              </div>

              {/* Note */}
              <div>
                <textarea
                  name="note"
                  value={customerInfo.note}
                  onChange={handleCustomerChange}
                  rows={2}
                  className="block w-full p-4 border border-white/10 rounded-xl bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-[#f27d26]/50 focus:border-[#f27d26]/50 transition-all outline-none resize-none text-sm text-white placeholder:text-white/30"
                  placeholder="Ghi chú thêm..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitted || isSending || cart.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-[#f27d26] text-white py-4 rounded-xl font-bold hover:bg-[#d96a1d] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-4 shadow-[0_10px_20px_rgba(242,125,38,0.3)]"
              >
                <ShoppingBag size={20} />
                <span>{isSending ? 'Đang gửi đơn...' : isSubmitted ? 'Đã gửi đơn!' : 'ĐẶT HÀNG NGAY'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      
      {/* Confirmation Modal */}
      <AnimatePresence>
        {isConfirmModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConfirmModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-stone-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 md:p-8">
                <h3 className="text-2xl font-serif font-bold text-white mb-6 text-center border-b border-white/10 pb-4">
                  Xác nhận đơn hàng
                </h3>
                
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {/* Customer Info Summary */}
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-widest text-[#f27d26] font-bold">Thông tin khách hàng</p>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-1">
                      <p className="text-sm text-white font-medium">Người nhận: {customerInfo.name} - {customerInfo.phone}</p>
                      <p className="text-sm"><span className="text-white/40">Địa chỉ:</span> <span className="text-white font-medium">{customerInfo.address}</span></p>
                    </div>
                  </div>

                  {/* Order Items Summary */}
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-widest text-[#f27d26] font-bold">Chi tiết đơn hàng</p>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                      {cart.map((item, idx) => {
                        const product = PRODUCTS.find(p => p.id === item.productId);
                        return (
                          <div key={idx} className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-white">{product?.name} - SL: {item.quantity}</p>
                            </div>
                            <p className="text-sm font-medium text-white">
                              {formatPrice(calculateItemTotal(item.productId, item.quantity))}
                            </p>
                          </div>
                        );
                      })}
                      <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                        <p className="text-sm font-bold text-white">Tổng cộng</p>
                        <p className="text-lg font-bold text-[#f27d26]">{formatPrice(totalAmount)}</p>
                      </div>
                    </div>
                  </div>

                  {/* User Note */}
                  {customerInfo.note && (
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-widest text-[#f27d26] font-bold">Ghi chú</p>
                      <p className="text-sm text-white/70 italic bg-white/5 p-3 rounded-xl border border-white/5">
                        "{customerInfo.note}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Important Note */}
                <div className="mt-6 p-4 bg-[#f27d26]/10 rounded-2xl border border-[#f27d26]/20">
                  <p className="text-xs text-white/80 leading-relaxed">
                    <span className="text-[#f27d26] font-bold">Lưu ý:</span> Sau khi xác nhận sẽ có nhân viên liên hệ để xác nhận đơn và tổng đơn hàng.
                  </p>
                </div>

                {/* Modal Actions */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <button
                    onClick={() => setIsConfirmModalOpen(false)}
                    className="py-3 px-6 rounded-xl border border-white/10 text-white font-medium hover:bg-white/5 transition-all active:scale-[0.98]"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={handleFinalConfirm}
                    className="py-3 px-6 rounded-xl bg-[#f27d26] text-white font-bold hover:bg-[#d96a1d] transition-all shadow-lg shadow-[#f27d26]/20 active:scale-[0.98]"
                  >
                    Xác nhận
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Scrollbar Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}} />
    </div>
  );
}
