import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc,
  Timestamp 
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ChevronRight,
  Phone,
  User,
  MapPin,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Order {
  id: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  items: any[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  createdAt: any;
}

const statusColors = {
  pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  preparing: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  ready: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const OrdersList = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
      setLoading(loading && false);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'orders');
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, 'update', `orders/${orderId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif italic text-white flex items-center gap-3">
          <ClipboardList className="text-red-500" />
          Active Orders
        </h2>
        <div className="text-sm text-neutral-500">
          Total: {orders.length} orders
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {orders.length === 0 ? (
          <div className="text-center py-20 bg-neutral-900 rounded-3xl border border-white/5">
            <ClipboardList className="w-16 h-16 text-neutral-800 mx-auto mb-4" />
            <p className="text-neutral-500">No orders found.</p>
          </div>
        ) : (
          orders.map((order) => (
            <motion.div 
              layout
              key={order.id}
              className="bg-neutral-900 border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                    <span className="text-neutral-500 text-xs">
                      {order.createdAt?.toDate().toLocaleString()}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                       <User className="w-4 h-4 text-neutral-500" />
                       {order.customerName || 'Guest'}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm text-neutral-400">
                      {order.customerPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {order.customerPhone}
                        </span>
                      )}
                      {order.customerAddress && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {order.customerAddress}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-black/20 p-4 rounded-2xl">
                    <ul className="space-y-2">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between text-sm text-neutral-300">
                          <span>{item.quantity}x {item.name}</span>
                          <span className="text-neutral-500">£{(item.priceValue * item.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 pt-3 border-t border-white/5 flex justify-between font-bold text-white">
                      <span>Total</span>
                      <span className="text-red-500">£{order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap lg:flex-col gap-2">
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <>
                      {order.status === 'pending' && (
                        <button 
                          onClick={() => updateStatus(order.id, 'confirmed')}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                        >
                          Confirm Order
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button 
                          onClick={() => updateStatus(order.id, 'preparing')}
                          className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button 
                          onClick={() => updateStatus(order.id, 'ready')}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                        >
                          Mark as Ready
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button 
                          onClick={() => updateStatus(order.id, 'delivered')}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                        >
                          Mark Delivered
                        </button>
                      )}
                      <button 
                        onClick={() => updateStatus(order.id, 'cancelled')}
                        className="bg-neutral-800 hover:bg-red-900/50 text-neutral-400 hover:text-red-500 px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrdersList;
