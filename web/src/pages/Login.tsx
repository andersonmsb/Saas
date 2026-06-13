import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/axios';

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { signIn } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isSignup) {
        if (!name) {
          setError('Preencha seu nome.');
          setIsLoading(false);
          return;
        }
        await api.post('/auth/signup', { name, email, password });
        const loginRes = await api.post('/auth/login', { email, password });
        const { token } = loginRes.data;
        await signIn({ token });
        
        // Criar clínica padrão para o usuário novo
        await api.post('/clinics', {
          name: `Clínica de ${name.split(' ')[0]}`,
          slug: `clinica-${Date.now()}`,
          email: email
        });
        
        navigate('/');
      } else {
        const response = await api.post('/auth/login', {
          email,
          password,
        });

        const { token } = response.data;
        await signIn({ token });
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro de autenticação. Verifique os dados.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f8fafc] overflow-hidden relative font-sans p-4">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-5%] left-[-5%] w-[30%] h-[30%] bg-brand-200/40 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-brand-100/40 blur-[100px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="mb-0"
          >
            <img src="/logo.png" alt="Esthify Logo" className="w-40 h-40 object-contain" />
          </motion.div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2 -mt-8">Esthify</h1>
          <p className="text-slate-500 font-medium">Sua clínica, elevada ao próximo nível.</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 rounded-[2.5rem]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            {isSignup && (
              <div className="space-y-2 mb-4">
                <label className="text-sm font-semibold text-slate-700 ml-1">Nome Completo</label>
                <div className="relative group">
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    required={isSignup}
                    className="w-full bg-slate-50 border border-slate-100 focus:border-brand-500/50 focus:ring-4 focus:ring-brand-500/5 focus:bg-white rounded-2xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 transition-all outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="w-full bg-slate-50 border border-slate-100 focus:border-brand-500/50 focus:ring-4 focus:ring-brand-500/5 focus:bg-white rounded-2xl py-3.5 pl-11 pr-4 text-slate-900 placeholder:text-slate-400 transition-all outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-semibold text-slate-700">Senha</label>
                {!isSignup && <a href="#" className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors">Esqueceu?</a>}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-slate-50 border border-slate-100 focus:border-brand-500/50 focus:ring-4 focus:ring-brand-500/5 focus:bg-white rounded-2xl py-3.5 pl-11 pr-4 text-slate-900 placeholder:text-slate-400 transition-all outline-none"
                />
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.02, translateY: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className="w-full bg-slate-900 hover:bg-brand-600 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-200/20 flex items-center justify-center gap-2 group transition-all mt-2 cursor-pointer active:shadow-inner"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {isSignup ? 'Criar Conta' : 'Entrar'}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-50 text-center">
            <p className="text-sm text-slate-500 font-medium">
              {isSignup ? 'Já tem uma conta?' : 'Não tem uma conta?'} {' '}
              <button 
                type="button" 
                onClick={() => setIsSignup(!isSignup)} 
                className="text-brand-600 hover:text-brand-700 font-bold"
              >
                {isSignup ? 'Fazer login' : 'Começar agora'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
