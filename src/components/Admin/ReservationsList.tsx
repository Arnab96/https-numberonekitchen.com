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
  Calendar, 
  Clock, 
  Mail, 
  Phone, 
  Users,
  CheckCircle2,
  XCircle,
  MoreVertical
} from 'lucide-react';
import { motion } from 'motion/react';

interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: any;
}

const statusColors = {
  pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  confirmed: 'bg-green-500/10 text-green-500 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  completed: 'bg-neutral-500/10 text-neutral-500 border-neutral-500/20',
};

const ReservationsList = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const resData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Reservation[];
      setReservations(resData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'reservations');
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (id: string, newStatus: Reservation['status']) => {
    try {
      await updateDoc(doc(db, 'reservations', id), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, 'update', `reservations/${id}`);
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
          <Calendar className="text-red-500" />
          Reservations
        </h2>
        <div className="text-sm text-neutral-500">
          Total: {reservations.length}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reservations.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-neutral-900 rounded-3xl border border-white/5">
            <Calendar className="w-16 h-16 text-neutral-800 mx-auto mb-4" />
            <p className="text-neutral-500">No reservations found.</p>
          </div>
        ) : (
          reservations.map((res) => (
            <motion.div 
              layout
              key={res.id}
              className="bg-neutral-900 border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-colors relative group"
            >
              <div className="flex justify-between items-start mb-6">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusColors[res.status]}`}>
                  {res.status}
                </span>
                <div className="text-xs text-neutral-500">
                  {res.createdAt?.toDate().toLocaleDateString()}
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-4 italic font-serif">{res.name}</h3>
              
              <div className="space-y-3 text-sm mb-6">
                <div className="flex items-center gap-3 text-neutral-400">
                  <Mail className="w-4 h-4 text-red-500/50" />
                  {res.email}
                </div>
                <div className="flex items-center gap-3 text-neutral-400">
                  <Phone className="w-4 h-4 text-red-500/50" />
                  {res.phone}
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-neutral-600 mb-1">Date</span>
                    <span className="text-white font-medium flex items-center gap-2">
                       <Calendar className="w-3 h-3 text-red-500" /> {res.date}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-neutral-600 mb-1">Time</span>
                    <span className="text-white font-medium flex items-center gap-2">
                       <Clock className="w-3 h-3 text-red-500" /> {res.time}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col mt-3">
                  <span className="text-[10px] uppercase tracking-widest text-neutral-600 mb-1">Guests</span>
                  <span className="text-white font-medium flex items-center gap-2">
                     <Users className="w-3 h-3 text-red-500" /> {res.guests}
                  </span>
                </div>
              </div>

              {res.status === 'pending' && (
                <div className="flex gap-2 mt-auto">
                  <button 
                    onClick={() => updateStatus(res.id, 'confirmed')}
                    className="flex-grow bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Confirm
                  </button>
                  <button 
                    onClick={() => updateStatus(res.id, 'cancelled')}
                    className="flex-grow bg-neutral-800 hover:bg-red-900/50 text-neutral-400 hover:text-red-500 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                </div>
              )}
              
              {res.status === 'confirmed' && (
                <button 
                  onClick={() => updateStatus(res.id, 'completed')}
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Mark Completed
                </button>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReservationsList;
