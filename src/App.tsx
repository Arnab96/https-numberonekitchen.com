/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from './lib/firebase';
import AdminPage from './pages/AdminPage';
import { 
  Menu as MenuIcon, 
  X, 
  MapPin, 
  Phone, 
  Clock, 
  Instagram, 
  Facebook, 
  ChevronRight,
  UtensilsCrossed,
  ChefHat,
  Wine,
  Calendar,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Smartphone,
  CheckCircle2,
  MessageCircle
} from 'lucide-react';

// --- Types ---
interface MenuItem {
  id: string;
  name: string;
  price: string;
  description?: string;
  priceValue: number;
}

interface CartItem extends MenuItem {
  quantity: number;
}

interface MenuCategory {
  title: string;
  items: MenuItem[];
}

// --- Data ---
const MENU_DATA: MenuCategory[] = [
  {
    title: "Cold Meze",
    items: [
      { id: "col-1", name: "Hummus", price: "£5.50", priceValue: 5.50, description: "Chickpeas puree, tahini, lemon juice and garlic" },
      { id: "col-2", name: "Ali Nazik", price: "£5.90", priceValue: 5.90, description: "Charcoal grilled aubergine & pepper marinated with yogurt" },
      { id: "col-3", name: "Cacik", price: "£5.50", priceValue: 5.50, description: "Finely chopped cucumbers mixed with thick yogurt garlic and mint" },
      { id: "col-4", name: "Saksuka", price: "£6.50", priceValue: 6.50, description: "A blend of fried aubergines mixed peppers and served with our house tomato sauce" },
      { id: "col-5", name: "Kisir", price: "£5.50", priceValue: 5.50, description: "Fine bulgur wheat mixed tomato sauce, spring onion, parsley and fresh mint" },
      { id: "col-6", name: "Olives", price: "£4.50", priceValue: 4.50, description: "Marinated mixed olives" },
      { id: "col-7", name: "Mixed Cold Meze", price: "£14.50", priceValue: 14.50, description: "Hummus, cacik, saksuka, kisir and ali nazik" },
    ]
  },
  {
    title: "Hot Meze",
    items: [
      { id: "hot-1", name: "Halloumi", price: "£6.90", priceValue: 6.90, description: "Chargrilled traditional Cypriot cheese slices with salad" },
      { id: "hot-2", name: "Lamb Meatballs", price: "£6.90", priceValue: 6.90, description: "Meatballs combining ground lamb and spices with tomato sauce and mozzarella topping" },
      { id: "hot-3", name: "Mussels", price: "£7.25", priceValue: 7.25, description: "Steamed mussels in Mediterranean tomato and garlic sauce" },
      { id: "hot-4", name: "Calamar", price: "£7.00", priceValue: 7.00, description: "Crispy fried squid rings served with tartar sauce" },
      { id: "hot-5", name: "Chilli Prawns", price: "£7.25", priceValue: 7.25, description: "Pan cooked king prawns mixed chilli peppers, garlic, parsley and butter" },
      { id: "hot-6", name: "Sigara Borek", price: "£5.50", priceValue: 5.50, description: "Deep fried filo pastry parcels filled with feta cheese and spring onion" },
      { id: "hot-7", name: "Numberone Borek", price: "£7.00", priceValue: 7.00, description: "Filo pastry rolls filled with minced meat, onion and mozzarella" },
      { id: "hot-8", name: "Halloumi Fries", price: "£6.90", priceValue: 6.90, description: "Deep fried Cyprus cheese served with fig jam" },
      { id: "hot-9", name: "Mixed Hot Meze", price: "£16.50", priceValue: 16.50, description: "Halloumi, falafel, sucuk, calamari and sigara borek" },
    ]
  },
  {
    title: "Charcoal Grill",
    items: [
      { id: "grill-1", name: "Chicken Shish", price: "£16.90", priceValue: 16.90, description: "Large chunks of succulent chicken breast in a mildly spiced marinade" },
      { id: "grill-2", name: "Lamb Shish", price: "£20.90", priceValue: 20.90, description: "Tender marinated lamb pieces cooked on the skewer" },
      { id: "grill-3", name: "Lamb Chops", price: "£22.90", priceValue: 22.90, description: "Succulent lamb chops seasoned with Turkish herbs" },
      { id: "grill-4", name: "Mixed Shish", price: "£19.90", priceValue: 19.90, description: "Charcoal grilled tender chicken and lamb shish" },
      { id: "grill-5", name: "T-Bone", price: "£35.00", priceValue: 35.00, description: "Classic T-Bone steak with house special chips" },
      { id: "grill-6", name: "Lamb Adana Kebab", price: "£16.90", priceValue: 16.90, description: "Lean minced lamb skewered with parsley and red peppers" },
      { id: "grill-7", name: "Chicken Wings", price: "£14.90", priceValue: 14.90, description: "Marinated chicken wings cooked over charcoal grill" },
    ]
  },
  {
    title: "Chef's Specials",
    items: [
      { id: "spec-1", name: "Cokertme", price: "£21.00", priceValue: 21.00, description: "Pan marinated and sealed with chef's special sauce" },
      { id: "spec-2", name: "Lamb Shank", price: "£19.95", priceValue: 19.95, description: "Slow cooked with own sauce served with mashed potatoes" },
      { id: "spec-3", name: "Chicken Sultan", price: "£18.95", priceValue: 18.95, description: "Pan sauteed chicken breast combined with double cream and spinach" },
      { id: "spec-4", name: "Numberone Burger", price: "£18.50", priceValue: 18.50, description: "Double Lamb, cheddar, caramelized onions, chips and salad" },
    ]
  },
  {
    title: "From The Sea",
    items: [
      { id: "sea-1", name: "Levrek", price: "£18.50", priceValue: 18.50, description: "Chargrilled whole sea bass with baby potatoes and vegetables" },
      { id: "sea-2", name: "Tiger Prawns", price: "£21.00", priceValue: 21.00, description: "Chargrilled tiger prawns with baby potatoes and vegetables" },
      { id: "sea-3", name: "Salmon", price: "£21.00", priceValue: 21.00, description: "Chargrilled salmon with baby potatoes and creamy mushrooms" },
      { id: "sea-4", name: "Octopus Grill", price: "£22.00", priceValue: 22.00, description: "Grilled marinated octopus with lemon, oregano and garlic" },
    ]
  },
  {
    title: "Vegetarian",
    items: [
      { id: "veg-1", name: "Mushroom Guvec", price: "£15.95", priceValue: 15.95, description: "Mushrooms with sauteed onions and unique spices" },
      { id: "veg-2", name: "Falafel", price: "£15.00", priceValue: 15.00, description: "Chickpeas and broad beans with hummus and salad" },
      { id: "veg-3", name: "Vegetable Guvec", price: "£15.95", priceValue: 15.95, description: "Mixed forest vegetables with special tomato sauce" },
      { id: "veg-4", name: "Imam Bayildi", price: "£15.95", description: "Stuffed aubergine with onions, tomatoes and chickpeas", priceValue: 15.95 },
    ]
  },
  {
    title: "Dessert",
    items: [
      { id: "des-1", name: "Baklava", price: "£6.50", priceValue: 6.50, description: "Traditional sweet pastry with ice cream" },
      { id: "des-2", name: "Cheesecake", price: "£6.50", priceValue: 6.50, description: "Raspberry cheesecake" },
      { id: "des-3", name: "Magnolia Pudding", price: "£6.50", priceValue: 6.50, description: "Turkish strawberry magnolia pudding" },
      { id: "des-4", name: "Chocolate Fudge Cake", price: "£6.50", priceValue: 6.50 },
    ]
  },
  {
    title: "Sides",
    items: [
      { id: "side-1", name: "Chips", price: "£3.90", priceValue: 3.90 },
      { id: "side-2", name: "Cajun Spiced Chips", price: "£5.00", priceValue: 5.00 },
      { id: "side-3", name: "Sauteed Vegetables", price: "£5.50", priceValue: 5.50 },
      { id: "side-4", name: "Salad", price: "£4.50", priceValue: 4.50 },
      { id: "side-5", name: "Rice or Bulgur", price: "£3.50", priceValue: 3.50 },
      { id: "side-6", name: "Fresh Bread", price: "£2.50", priceValue: 2.50 },
    ]
  },
  {
    title: "Chef Salad",
    items: [
      { id: "sal-1", name: "Chicken Salad", price: "£15.50", priceValue: 15.50, description: "Crispy chicken breast with mixed peppers and Caesar sauce" },
      { id: "sal-2", name: "Cheese Salad", price: "£13.50", priceValue: 13.50, description: "Mixed salad with feta cheese balls and pomegranate sauce" },
    ]
  },
  {
    title: "Kids Menu",
    items: [
      { id: "kid-1", name: "Fish Fingers", price: "£7.50", priceValue: 7.50, description: "With chips and any soft drink" },
      { id: "kid-2", name: "Beef Burger", price: "£8.00", priceValue: 8.00, description: "With chips and any soft drink" },
      { id: "kid-3", name: "Chicken Nuggets", price: "£8.00", priceValue: 8.00, description: "With chips and any soft drink" },
      { id: "kid-4", name: "Chicken Shish", price: "£8.00", priceValue: 8.00, description: "With chips and any soft drink" },
    ]
  }
];

// --- Components ---

const BrandLogo = ({ isScrolled = false, dark = true }: { isScrolled?: boolean, dark?: boolean }) => (
  <div className="flex flex-col items-center md:items-start group transition-transform duration-300">
    <div className="flex items-stretch font-sans font-black tracking-tighter text-sm md:text-lg overflow-hidden">
      <div className="bg-[#FF0000] text-black px-2 py-1 flex items-center">
        NUMBER ONE
      </div>
      <div className="bg-black text-white px-2 py-1 border-y-2 border-white flex items-center whitespace-nowrap">
        TURKISH KITCHEN
      </div>
    </div>
    <div className={`text-[6px] md:text-[8px] mt-1 tracking-[0.15em] font-bold uppercase transition-colors text-white/80 group-hover:text-white`}>
      Mediterranean Restaurant & Cocktail Bar
    </div>
  </div>
);

const Navbar = ({ cartCount, onOpenCart }: { cartCount: number, onOpenCart: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-neutral-950/95 backdrop-blur-md shadow-2xl py-4 border-b border-white/5' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <a href="#" className="flex-shrink-0">
          <BrandLogo isScrolled={isScrolled} />
        </a>

        {/* Desktop Links */}
        <div className={`hidden md:flex items-center space-x-8 text-sm font-medium uppercase tracking-widest text-neutral-300`}>
          <a href="#" className="hover:text-red-500 transition-colors border-b-2 border-transparent hover:border-red-600 pb-1">Home</a>
          <a href="#about" className="hover:text-red-500 transition-colors border-b-2 border-transparent hover:border-red-600 pb-1">About</a>
          <a href="#menu" className="hover:text-red-500 transition-colors border-b-2 border-transparent hover:border-red-600 pb-1">Menu</a>
          <a href="#contact" className="hover:text-red-500 transition-colors border-b-2 border-transparent hover:border-red-600 pb-1">Contact</a>
          
          <button 
            onClick={onOpenCart}
            className="relative p-2 hover:bg-white/10 rounded-full transition-colors text-white"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-neutral-950">
                {cartCount}
              </span>
            )}
          </button>

          <a href="#menu" className={`bg-white border-2 border-white text-neutral-950 hover:bg-transparent hover:text-white px-6 py-2.5 rounded-full transition-all font-bold shadow-lg`}>
            Order Now
          </a>

          <a href="#reservations" className="bg-red-600 text-white px-6 py-2.5 rounded-full hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20">
            Book a Table
          </a>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-4 md:hidden">
          <button 
            onClick={onOpenCart}
            className={`relative p-2 rounded-full transition-colors text-white`}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-white">
            {mobileMenuOpen ? <X /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-neutral-950 shadow-2xl py-8 px-6 md:hidden flex flex-col space-y-6 items-center border-t border-white/5"
          >
            <a href="#menu" onClick={() => setMobileMenuOpen(false)} className="text-red-500 text-lg font-bold uppercase tracking-widest">Order Now</a>
            <a href="#" onClick={() => setMobileMenuOpen(false)} className="text-neutral-300 text-lg font-medium hover:text-white uppercase tracking-widest text-sm">Home</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-neutral-300 text-lg font-medium hover:text-white uppercase tracking-widest text-sm">About</a>
            <a href="#menu" onClick={() => setMobileMenuOpen(false)} className="text-neutral-300 text-lg font-medium hover:text-white uppercase tracking-widest text-sm">Menu</a>
            <a href="#reservations" onClick={() => setMobileMenuOpen(false)} className="text-neutral-300 text-lg font-medium hover:text-white uppercase tracking-widest text-sm">Reservations</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="text-neutral-300 text-lg font-medium hover:text-white uppercase tracking-widest text-sm">Contact</a>
            <a href="#reservations" onClick={() => setMobileMenuOpen(false)} className="bg-red-600 text-white px-8 py-3 rounded-full w-full max-w-xs font-bold uppercase tracking-widest text-sm shadow-xl shadow-red-600/20">
              Book a Table
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-neutral-900">
      {/* Background Image Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1590593162211-f13425085e44?auto=format&fit=crop&q=80&w=2000" 
          alt="Turkish Food Hero" 
          className="w-full h-full object-cover opacity-50 scale-105 animate-slow-zoom"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80"></div>
      </div>

      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block text-red-500 font-medium tracking-[0.3em] uppercase text-xs mb-4">Authentic Turkish Kitchen</span>
          <h1 className="text-5xl md:text-8xl font-serif text-white mb-6 leading-[1.1]">
            A Taste of <span className="italic">Tradition</span>
          </h1>
          <p className="text-neutral-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Experience the vibrant flavours of Turkey in the heart of Leighton Buzzard. 
            Fresh ingredients, charcoal grill perfection, and warm hospitality.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#menu" className="w-full sm:w-auto bg-red-600 text-white px-10 py-4 rounded-full font-bold hover:bg-red-700 transition-all transform hover:scale-105 shadow-xl shadow-red-600/20 uppercase tracking-widest text-sm">
              Order Now
            </a>
            <a href="#reservations" className="w-full sm:w-auto border border-white/30 text-white px-10 py-4 rounded-full font-medium hover:bg-white hover:text-neutral-900 transition-all uppercase tracking-widest text-sm">
              Reservations
            </a>
          </div>
        </motion.div>
      </div>
      
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <div className="w-[1px] h-12 bg-gradient-to-b from-red-500 to-transparent"></div>
      </div>
    </section>
  );
};

const AboutSection = () => {
  return (
    <section id="about" className="py-24 bg-stone-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1200" 
                alt="Chef Cooking" 
                className="w-full aspect-[4/5] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-red-600/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-red-600/20 w-[110%] h-[110%] rounded-3xl pointer-events-none"></div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-red-600 font-medium tracking-[0.2em] uppercase text-sm mb-4">Our Story</h2>
            <h3 className="text-4xl md:text-5xl font-serif text-neutral-900 mb-8 leading-tight">
              Number One Kitchen: Where <span className="italic">Heritage</span> meets Modern Flare
            </h3>
            <p className="text-neutral-600 text-lg mb-6 leading-relaxed">
              At Numberone Kitchen, we believe dining is an art form. Our journey began with a simple passion: Bringing authentic Turkish flavors to Leighton Buzzard without compromise.
            </p>
            <p className="text-neutral-600 text-lg mb-8 leading-relaxed">
              Our signature charcoal grill is the heart of our kitchen, infusing every dish with that unmistakable smokey depth. From succulent kebabs to vibrant mezes, every plate tells a story of tradition.
            </p>
            
            <div className="grid grid-cols-2 gap-8 mb-10">
              <div className="flex items-start gap-4">
                <div className="bg-red-100 p-3 rounded-2xl">
                  <UtensilsCrossed className="text-red-600 w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-800">Authentic Meze</h4>
                  <p className="text-sm text-neutral-500">Handcrafted daily</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-red-100 p-3 rounded-2xl">
                  <Wine className="text-red-600 w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-800">Craft Cocktails</h4>
                  <p className="text-sm text-neutral-500">Expertly mixed</p>
                </div>
              </div>
            </div>

            <button className="flex items-center gap-2 group text-red-600 font-bold uppercase tracking-widest text-sm">
              Discover More <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const MenuSection = ({ onAddToCart }: { onAddToCart: (item: MenuItem) => void }) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <section id="menu" className="py-24 bg-neutral-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-red-600 font-medium tracking-[0.2em] uppercase text-sm">Gastronomy</span>
          <h2 className="text-4xl md:text-6xl font-serif text-white mt-4 mb-8 italic">The Menu</h2>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 border-b border-neutral-900 mb-12">
            {MENU_DATA.map((cat, idx) => (
              <button
                key={cat.title}
                onClick={() => setActiveTab(idx)}
                className={`pb-4 px-2 text-sm md:text-base font-medium tracking-widest transition-all relative ${activeTab === idx ? 'text-red-600' : 'text-neutral-500 hover:text-neutral-300'}`}
              >
                {cat.title}
                {activeTab === idx && (
                  <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 w-full h-[2px] bg-red-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        <motion.div
           key={activeTab}
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
           className="grid grid-cols-1 md:grid-cols-2 gap-12"
        >
          {MENU_DATA[activeTab].items.map((item) => (
            <div key={item.id} className="group p-4 hover:bg-neutral-900 rounded-2xl transition-colors border border-transparent hover:border-neutral-800">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-grow pr-4">
                  <h4 className="text-xl font-serif text-neutral-100 group-hover:text-red-600 transition-colors mb-1">{item.name}</h4>
                  {item.description && (
                    <p className="text-neutral-500 text-sm italic">{item.description}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-3">
                  <span className="text-lg font-bold text-white whitespace-nowrap">{item.price}</span>
                  <button 
                    onClick={() => onAddToCart(item)}
                    className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-transform hover:scale-110 shadow-md active:scale-95"
                    title="Add to cart"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="mt-20 p-10 bg-neutral-900 border border-neutral-800 rounded-[3rem] text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <ChefHat className="w-48 h-48" />
          </div>
          <h3 className="text-3xl font-serif mb-4 italic">Lunch Offer</h3>
          <p className="text-neutral-400 mb-8 max-w-lg mx-auto">
            Monday – Friday 12:00 pm – 4:00 pm. Enjoy our 2-course curated menu for just £13.
          </p>
          <button className="bg-red-600 text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-red-700 transition-colors">
            View Lunch Menu
          </button>
        </div>
      </div>
    </section>
  );
};

const ReservationSection = ({ onReservationSuccess }: { onReservationSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: '2 Guests'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await addDoc(collection(db, 'reservations'), {
        ...formData,
        status: 'pending',
        createdAt: Timestamp.now()
      });
      onReservationSuccess();
      setFormData({
        name: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        guests: '2 Guests'
      });
    } catch (error) {
      handleFirestoreError(error, 'create', 'reservations');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="reservations" className="py-24 bg-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/3 h-full bg-stone-50 skew-x-[-15deg] translate-x-1/2 -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-red-600 font-medium tracking-[0.2em] uppercase text-sm">Experience</span>
            <h2 className="text-4xl md:text-6xl font-serif text-neutral-900 mt-4 mb-8 italic">Reserve a Table</h2>
            <p className="text-neutral-600 text-lg mb-8 leading-relaxed max-w-md">
              Join us for an unforgettable culinary journey. Whether it's a romantic dinner or a family gathering, we'll make sure your evening is perfect.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4 text-neutral-800">
                <div className="bg-red-100 p-3 rounded-xl"><UtensilsCrossed className="w-5 h-5 text-red-600" /></div>
                <p className="font-medium">Curated Dining Experience</p>
              </div>
              <div className="flex items-center gap-4 text-neutral-800">
                <div className="bg-red-100 p-3 rounded-xl"><Wine className="w-5 h-5 text-red-600" /></div>
                <p className="font-medium">Signature Cocktails & Fine Wines</p>
              </div>
              <div className="flex items-center gap-4 text-neutral-800">
                <div className="bg-red-100 p-3 rounded-xl"><ChefHat className="w-5 h-5 text-red-600" /></div>
                <p className="font-medium">Authentic Turkish Techniques</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl border border-neutral-100 relative z-10"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Full Name</label>
                  <input 
                    required
                    type="text" 
                    placeholder="Your Name"
                    className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Phone Number</label>
                  <input 
                    required
                    type="tel" 
                    placeholder="+44 000 000 0000"
                    className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Email Address</label>
                <input 
                  required
                  type="email" 
                  placeholder="hello@example.com"
                  className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Guests</label>
                  <select 
                    className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors appearance-none cursor-pointer"
                    value={formData.guests}
                    onChange={(e) => setFormData({...formData, guests: e.target.value})}
                  >
                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                      <option key={n} value={`${n} Guest${n > 1 ? 's' : ''}`}>{n} Guest{n > 1 ? 's' : ''}</option>
                    ))}
                    <option value="10+ Guests">10+ Guests</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Date</label>
                  <input 
                    required
                    type="date"
                    className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors cursor-pointer"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 pl-2">Time</label>
                  <input 
                    required
                    type="time"
                    className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-600 transition-colors cursor-pointer"
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                  />
                </div>
              </div>

              <button 
                disabled={isSubmitting}
                className="w-full bg-neutral-900 text-white py-5 rounded-2xl font-bold uppercase tracking-widest hover:bg-neutral-800 transition-all flex items-center justify-center gap-3 shadow-xl shadow-neutral-900/20 active:scale-95 disabled:bg-neutral-400"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Booking...
                  </>
                ) : (
                  <>Request Booking</>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const ContactSection = () => {
  return (
    <section id="contact" className="py-24 bg-neutral-950 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,0,0,0.05),transparent)] pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-6 text-center mb-16 relative z-10">
          <span className="text-red-600 font-medium tracking-[0.2em] uppercase text-sm">Atmosphere</span>
          <h2 className="text-4xl md:text-6xl font-serif text-white mt-4 mb-12 italic">Our Gallery</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="overflow-hidden rounded-3xl h-72 group relative">
                  <img src="https://images.unsplash.com/photo-1574071318508-1cdbad80ad50?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Fresh Hummus</span>
                  </div>
              </div>
              <div className="overflow-hidden rounded-3xl h-72 group relative lg:translate-y-12">
                  <img src="https://images.unsplash.com/photo-1529193591184-b1d58b34ecdf?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Adana Kebab</span>
                  </div>
              </div>
              <div className="overflow-hidden rounded-3xl h-72 group relative">
                  <img src="https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Lamb Chops</span>
                  </div>
              </div>
              <div className="overflow-hidden rounded-3xl h-72 group relative">
                  <img src="https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Traditional Baklava</span>
                  </div>
              </div>
              <div className="overflow-hidden rounded-3xl h-72 group relative lg:translate-y-12">
                  <img src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Chef Salad</span>
                  </div>
              </div>
              <div className="overflow-hidden rounded-3xl h-72 group relative">
                  <img src="https://images.unsplash.com/photo-1590593162211-f13425085e44?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-serif italic text-xl">Cold Meze Platter</span>
                  </div>
              </div>
          </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-neutral-900 border border-neutral-800 p-12 rounded-[2rem] shadow-sm flex flex-col items-center text-center">
            <div className="bg-red-100/10 p-4 rounded-full mb-6 text-red-600">
              <MapPin className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-serif mb-4 text-white">Location</h4>
            <p className="text-neutral-400 leading-relaxed">
              22 High St, Leighton Buzzard<br />LU7 1EA, United Kingdom
            </p>
          </div>
          
          <div className="bg-red-600 p-12 rounded-[2rem] shadow-2xl shadow-red-600/20 flex flex-col items-center text-center text-white transform scale-105 z-10">
            <div className="bg-white/20 p-4 rounded-full mb-6">
              <Calendar className="text-white w-8 h-8" />
            </div>
            <h4 className="text-xl font-serif mb-4">Opening Hours</h4>
            <div className="space-y-2 text-red-50">
              <p>Mon – Fri: 11:00 – 22:00</p>
              <p>Saturday: 11:00 – 22:00</p>
              <p>Sunday: 11:00 – 22:00</p>
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 p-12 rounded-[2rem] shadow-sm flex flex-col items-center text-center">
            <div className="bg-red-100/10 p-4 rounded-full mb-6 text-red-600">
              <Phone className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-serif mb-4 text-white">Reservations</h4>
            <p className="text-white text-lg font-bold mb-2">01525 377500</p>
            <p className="text-neutral-400 text-sm italic">Call us to book a table for your next event.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const CartDrawer = ({ 
  isOpen, 
  onClose, 
  cartItems, 
  onUpdateQuantity, 
  onRemoveItem,
  onCheckout
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  cartItems: CartItem[], 
  onUpdateQuantity: (id: string, delta: number) => void,
  onRemoveItem: (id: string) => void,
  onCheckout: () => void
}) => {
  const subtotal = cartItems.reduce((acc, item) => acc + (item.priceValue * item.quantity), 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-neutral-950 shadow-2xl z-[70] flex flex-col border-l border-white/5"
          >
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-neutral-900">
              <h3 className="text-2xl font-serif italic text-white">Your Order</h3>
              <button onClick={onClose} className="p-2 hover:bg-neutral-800 rounded-full transition-colors text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-neutral-600 space-y-4">
                  <ShoppingCart className="w-16 h-16 opacity-10" />
                  <p className="text-xl font-serif text-neutral-500">Your cart is empty</p>
                  <button onClick={onClose} className="text-red-500 font-bold uppercase tracking-widest text-sm hover:text-red-400 transition-colors">Start Ordering</button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 border-b border-white/5 pb-6">
                    <div className="flex-grow">
                      <h4 className="font-bold text-neutral-100">{item.name}</h4>
                      <p className="text-sm text-neutral-500 mb-2">{item.price}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center border border-neutral-800 rounded-full px-2 bg-neutral-900">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-white">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button 
                          onClick={() => onRemoveItem(item.id)}
                          className="text-neutral-600 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">£{(item.priceValue * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-8 border-t border-white/5 bg-neutral-900 space-y-4">
                <div className="flex justify-between items-center text-lg">
                  <span className="text-neutral-400">Subtotal</span>
                  <span className="font-bold text-white">£{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-neutral-500 text-sm">
                  <span>Service Fee</span>
                  <span>Included</span>
                </div>
                <div className="flex justify-between items-center text-xl font-serif pt-2">
                  <span className="italic text-neutral-300">Total</span>
                  <span className="font-bold text-white border-b-2 border-red-600">£{subtotal.toFixed(2)}</span>
                </div>
                <button 
                  onClick={onCheckout}
                  className="w-full bg-red-600 text-white py-4 rounded-xl font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 active:scale-95"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const CheckoutModal = ({ 
  isOpen, 
  onClose, 
  total,
  onComplete
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  total: number,
  onComplete: () => void
}) => {
  const [method, setMethod] = useState<'card' | 'banking' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onComplete();
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-6 z-[80]">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative bg-neutral-950 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5"
          >
            <div className="p-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-serif italic mb-2 text-white">Secure Checkout</h3>
                  <p className="text-neutral-500">Complete your gourmet experience</p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-neutral-900 rounded-full text-neutral-400">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-8 p-6 bg-neutral-900 rounded-2xl border border-white/5 flex justify-between items-center">
                <span className="font-medium text-neutral-400">Amount to Pay</span>
                <span className="text-2xl font-bold text-white">£{total.toFixed(2)}</span>
              </div>

              <div className="space-y-4 mb-10">
                <p className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-2">Select Payment Method</p>
                <button 
                  onClick={() => setMethod('banking')}
                  className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${method === 'banking' ? 'border-red-600 bg-red-600/5' : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'}`}
                >
                  <div className={`p-3 rounded-xl ${method === 'banking' ? 'bg-red-600 text-white' : 'bg-neutral-800 text-neutral-500'}`}>
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <p className={`font-bold ${method === 'banking' ? 'text-white' : 'text-neutral-300'}`}>UK Mobile Banking</p>
                    <p className="text-xs text-neutral-500">Instant transfer via your banking app</p>
                  </div>
                </button>

                <button 
                  onClick={() => setMethod('card')}
                  className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${method === 'card' ? 'border-white bg-white text-neutral-950' : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'}`}
                >
                  <div className={`p-3 rounded-xl ${method === 'card' ? 'bg-neutral-950 text-white' : 'bg-neutral-800 text-neutral-500'}`}>
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold">Card Payment</p>
                    <p className={`text-xs ${method === 'card' ? 'text-neutral-500' : 'text-neutral-500'}`}>Debit or Credit Card (Stripe)</p>
                  </div>
                </button>
              </div>

              <button 
                disabled={!method || isProcessing}
                onClick={handlePay}
                className="w-full bg-red-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-white py-5 rounded-2xl font-bold uppercase tracking-widest hover:bg-red-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-red-600/20"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>Pay Now £{total.toFixed(2)}</>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Footer = ({ onOrderNow }: { onOrderNow: () => void }) => {
  return (
    <footer className="bg-neutral-950 text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="lg:col-span-1">
            <div className="mb-8">
              <BrandLogo />
            </div>
            <p className="text-neutral-500 leading-relaxed mb-6">
                Redefining Turkish cuisine with passion and tradition. Visit us for an unforgettable dining experience.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-3 bg-neutral-900 rounded-full hover:bg-red-600 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="p-3 bg-neutral-900 rounded-full hover:bg-red-600 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h5 className="text-lg font-serif mb-6 italic">Quick Links</h5>
            <ul className="space-y-4 text-neutral-500">
              <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">Our Story</a></li>
              <li><a href="#menu" className="hover:text-white transition-colors">View Menu</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h5 className="text-lg font-serif mb-6 italic">Featured Menu</h5>
            <ul className="space-y-4 text-neutral-500">
              <li>Charcoal Grill</li>
              <li>Cold & Hot Meze</li>
              <li>Chef's Specials</li>
              <li>Signature Cocktails</li>
            </ul>
          </div>

          <div>
            <h5 className="text-lg font-serif mb-6 italic">Newsletter</h5>
            <p className="text-neutral-500 mb-4 text-sm">Join our mailing list for updates and exclusive offers.</p>
            <div className="flex flex-col gap-3">
              <input 
                type="email" 
                placeholder="Your email address" 
                className="bg-neutral-900 border border-neutral-800 rounded-full px-6 py-3 text-sm focus:outline-none focus:border-red-600 transition-colors"
                id="newsletter-email"
              />
              <button className="bg-red-600 text-white rounded-full py-3 text-sm font-bold uppercase tracking-widest hover:bg-red-700 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        
        {/* Bottom CTA for Order Now */}
        <div className="bg-neutral-900 p-8 rounded-[2.5rem] border border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-8 mb-16 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 blur-3xl -mr-16 -mt-16 group-hover:bg-red-600/10 transition-colors"></div>
          <div className="text-center md:text-left relative z-10">
            <h3 className="text-3xl font-serif italic mb-2 tracking-tight">Ready for a Feast?</h3>
            <p className="text-neutral-500 max-w-md">Experience the authentic flavours of Turkey delivered straight to your door or ready for collection.</p>
          </div>
          <button 
            onClick={onOrderNow}
            className="relative z-10 whitespace-nowrap bg-red-600 text-white px-12 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 active:scale-95 group-hover:scale-105"
          >
            Order Now
          </button>
        </div>
        
        <div className="border-t border-neutral-900 pt-10 flex flex-col md:flex-row justify-between items-center gap-4 text-neutral-600 text-sm">
          <p>© 2024 Numberone Kitchen. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const MainApp = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);

  useEffect(() => {
    // Smooth scroll behavior
    const handleAnchorClick = function (this: HTMLAnchorElement, e: Event) {
          const href = this.getAttribute('href');
          if (!href || href === '#' || href.startsWith('/')) return;
          
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth'
            });
          }
    };

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', handleAnchorClick);
    });
    return () => {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.removeEventListener('click', handleAnchorClick);
      });
    };
  }, []);

  const addToCart = (item: MenuItem) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const totalAmount = cartItems.reduce((acc, item) => acc + (item.priceValue * item.quantity), 0);

  const handleOrderComplete = async () => {
    if (isOrdering) return;
    setIsOrdering(true);
    
    try {
      await addDoc(collection(db, 'orders'), {
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          priceValue: item.priceValue
        })),
        total: totalAmount,
        status: 'pending',
        customerName: 'Online Order', // Could add a form here
        createdAt: Timestamp.now()
      });
      
      setCheckoutOpen(false);
      setCartItems([]);
      setOrderSuccess(true);
      setTimeout(() => setOrderSuccess(false), 5000);
    } catch (error) {
      handleFirestoreError(error, 'create', 'orders');
    } finally {
      setIsOrdering(false);
    }
  };

  const handleReservationComplete = () => {
    setReservationSuccess(true);
    setTimeout(() => setReservationSuccess(false), 5000);
  };

  return (
    <Routes>
      <Route path="/admin/*" element={<AdminPage />} />
      <Route path="/" element={
        <div className="min-h-screen bg-white font-sans selection:bg-red-200 selection:text-red-900 overflow-x-hidden">
          <Navbar cartCount={cartItems.reduce((a, b) => a + b.quantity, 0)} onOpenCart={() => setCartOpen(true)} />
          <Hero />
          <AboutSection />
          <MenuSection onAddToCart={addToCart} />
          <ReservationSection onReservationSuccess={handleReservationComplete} />
          <ContactSection />
          <Footer onOrderNow={() => {
            const menuSection = document.getElementById('menu');
            if (menuSection) menuSection.scrollIntoView({ behavior: 'smooth' });
          }} />

          {/* Floating Action Buttons */}
          <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-4">
            {/* WhatsApp Button */}
            <motion.a
              href="https://wa.me/441525377500"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center justify-center group relative"
              title="Chat on WhatsApp"
            >
              <MessageCircle className="w-6 h-6 fill-current" />
              <span className="absolute right-full mr-4 bg-white text-neutral-800 px-3 py-1.5 rounded-lg text-sm font-bold shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                Chat on WhatsApp
              </span>
            </motion.a>

            {/* Floating Order Now (Mobile Only) */}
            <motion.button
              onClick={() => setCartOpen(true)}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="md:hidden bg-red-600 text-white p-4 rounded-full shadow-2xl flex items-center justify-center group relative"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-neutral-900 text-red-500 text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-red-600">
                  {cartItems.length}
                </span>
              )}
            </motion.button>
          </div>

          <CartDrawer 
            isOpen={cartOpen} 
            onClose={() => setCartOpen(false)} 
            cartItems={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeItem}
            onCheckout={() => {
              setCartOpen(false);
              setCheckoutOpen(true);
            }}
          />

          <CheckoutModal 
            isOpen={checkoutOpen} 
            onClose={() => setCheckoutOpen(false)} 
            total={totalAmount}
            onComplete={handleOrderComplete}
          />

          <AnimatePresence>
            {orderSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-800 text-white px-8 py-4 rounded-3xl shadow-2xl z-[100] flex items-center gap-4"
              >
                <div className="bg-red-600 p-2 rounded-full">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold">Order Received!</p>
                  <p className="text-sm text-neutral-400">We've started preparing your delicious meal.</p>
                </div>
              </motion.div>
            )}
            
            {reservationSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-stone-900 border border-stone-800 text-white px-8 py-4 rounded-3xl shadow-2xl z-[100] flex items-center gap-4 w-[90%] max-w-md"
              >
                <div className="bg-green-600 p-2 rounded-full">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-green-500">Table Requested!</p>
                  <p className="text-sm text-neutral-400">We'll contact you shortly to confirm your booking.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainApp />
    </BrowserRouter>
  );
}
