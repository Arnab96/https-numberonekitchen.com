import React, { useState } from 'react';
import { signInWithGoogle } from '../../lib/firebase';
import { LogIn, Lock } from 'lucide-react';
import { motion } from 'motion/react';

const Login = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 bg-[radial-gradient(circle_at_center,rgba(255,0,0,0.05),transparent)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-neutral-900 border border-white/5 rounded-[3rem] p-10 md:p-12 shadow-2xl text-center space-y-8"
      >
        <div className="flex flex-col items-center">
            <div className="mb-8">
                <div className="flex flex-col font-sans font-black tracking-tighter text-lg md:text-xl overflow-hidden">
                    <div className="bg-[#FF0000] text-black px-3 py-1.5 flex items-center justify-center">
                    NUMBER ONE
                    </div>
                    <div className="bg-black text-white px-3 py-1.5 border-y-2 border-white flex items-center justify-center whitespace-nowrap">
                    KITCHEN ADMIN
                    </div>
                </div>
            </div>
            <div className="w-16 h-16 bg-red-600/10 rounded-3xl flex items-center justify-center text-red-500 mb-6">
                <Lock className="w-8 h-8" />
            </div>
          <h1 className="text-3xl font-serif italic text-white">Restricted Access</h1>
          <p className="text-neutral-500 mt-2">Sign in to manage your kitchen operations.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-2xl text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-white text-black py-5 rounded-2xl font-bold uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-neutral-200 transition-all active:scale-95 disabled:bg-neutral-600 disabled:text-neutral-400"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
          ) : (
            <>
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              Sign in with Google
            </>
          )}
        </button>

        <p className="text-[10px] text-neutral-600 uppercase tracking-[0.2em] font-medium">
          Authorized Personnel Only
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
