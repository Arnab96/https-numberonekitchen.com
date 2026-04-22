import React, { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import Login from '../components/Admin/Login';
import AdminLayout from '../components/Admin/AdminLayout';
import { ShieldAlert } from 'lucide-react';

const AdminPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authenticatedUser) => {
      setUser(authenticatedUser);
      if (authenticatedUser) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', authenticatedUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-6">
          <div className="w-20 h-20 bg-red-600/10 rounded-full flex items-center justify-center text-red-500 mx-auto">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-serif italic text-white">Access Denied</h1>
          <p className="text-neutral-500">Your account ({user.email}) is not authorized to access the admin dashboard.</p>
          <button 
            onClick={() => auth.signOut()}
            className="bg-neutral-900 border border-white/10 text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-neutral-800 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return <AdminLayout />;
};

export default AdminPage;
