import React, { useState, useEffect } from 'react';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  ClipboardList, 
  Calendar, 
  LogOut,
  ChevronLeft,
  Bell
} from 'lucide-react';
import OrdersList from './OrdersList';
import ReservationsList from './ReservationsList';
import { motion } from 'motion/react';

const AdminLayout = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'reservations' | 'menu'>('dashboard');
  const [user, setUser] = useState(auth.currentUser);

  const handleLogout = () => auth.signOut();

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'reservations', label: 'Reservations', icon: Calendar },
    { id: 'menu', label: 'Menu Editor', icon: UtensilsCrossed },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'orders':
        return <OrdersList />;
      case 'reservations':
        return <ReservationsList />;
      case 'dashboard':
        return (
          <div className="space-y-12">
            <header>
              <h1 className="text-4xl md:text-5xl font-serif italic text-white mb-4">Good evening, Admin</h1>
              <p className="text-neutral-500">Here's what's happening at Numberone Kitchen today.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-neutral-900 p-8 rounded-[2.5rem] border border-white/5 space-y-4">
                <div className="w-12 h-12 bg-red-600/10 rounded-2xl flex items-center justify-center text-red-500">
                  <ClipboardList />
                </div>
                <div>
                  <p className="text-neutral-500 text-sm font-bold uppercase tracking-widest">Today's Orders</p>
                  <p className="text-3xl font-serif text-white">0</p>
                </div>
              </div>
              <div className="bg-neutral-900 p-8 rounded-[2.5rem] border border-white/5 space-y-4">
                <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500">
                  <Calendar />
                </div>
                <div>
                  <p className="text-neutral-500 text-sm font-bold uppercase tracking-widest">Active Reservations</p>
                  <p className="text-3xl font-serif text-white">0</p>
                </div>
              </div>
              <div className="bg-neutral-900 p-8 rounded-[2.5rem] border border-white/5 space-y-4">
                <div className="w-12 h-12 bg-green-600/10 rounded-2xl flex items-center justify-center text-green-500">
                  <UtensilsCrossed />
                </div>
                <div>
                  <p className="text-neutral-500 text-sm font-bold uppercase tracking-widest">Menu Items</p>
                  <p className="text-3xl font-serif text-white">42</p>
                </div>
              </div>
            </div>

            <div className="bg-neutral-900 rounded-[2.5rem] border border-white/5 p-10 flex flex-col items-center justify-center text-center space-y-6">
               <div className="p-6 bg-black/20 rounded-full text-red-500">
                  <Bell className="w-12 h-12" />
               </div>
               <h3 className="text-2xl font-serif italic text-white">Live Updates</h3>
               <p className="text-neutral-500 max-w-sm">Switch to Orders or Reservations tabs to manage real-time requests from your customers.</p>
               <button 
                onClick={() => setActiveTab('orders')}
                className="bg-red-600 text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-red-700 transition-colors"
               >
                 Manage Orders
               </button>
            </div>
          </div>
        );
      case 'menu':
        return (
          <div className="text-center py-20 bg-neutral-900 rounded-3xl border border-white/5">
            <UtensilsCrossed className="w-16 h-16 text-neutral-800 mx-auto mb-4" />
            <h3 className="text-white font-bold mb-2">Menu Editor coming soon</h3>
            <p className="text-neutral-500">The current menu is static in the codebase. Use this space in the future to manage items dynamically.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 p-6 flex flex-col hidden lg:flex">
        <div className="mb-12">
          <div className="flex flex-col font-sans font-black tracking-tighter text-sm md:text-lg overflow-hidden">
            <div className="bg-[#FF0000] text-black px-2 py-1 flex items-center justify-center">
              NUMBER ONE
            </div>
            <div className="bg-black text-white px-2 py-1 border-y-2 border-white flex items-center justify-center whitespace-nowrap">
              KITCHEN ADMIN
            </div>
          </div>
        </div>

        <nav className="flex-grow space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-neutral-500 hover:text-white hover:bg-neutral-900'}`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-bold text-sm tracking-wide">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-neutral-500 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-bold text-sm tracking-wide">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-6 md:p-12 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          {/* Mobile Bottom Nav */}
          <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] bg-neutral-900/90 backdrop-blur-md border border-white/10 rounded-3xl p-4 flex justify-between items-center z-50">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`p-3 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-red-600 text-white' : 'text-neutral-500'}`}
              >
                <tab.icon className="w-6 h-6" />
              </button>
            ))}
            <button onClick={handleLogout} className="p-3 text-neutral-500 hover:text-red-500"><LogOut className="w-6 h-6" /></button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
