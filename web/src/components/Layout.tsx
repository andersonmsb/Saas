import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  DollarSign, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Bell,
  Search,
  User,
  Sparkles,
  UserCog,
  LifeBuoy
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Calendar, label: 'Agenda', path: '/schedule' },
  { icon: Users, label: 'Clientes', path: '/patients' },
  { icon: Sparkles, label: 'Serviços', path: '/services' },
  { icon: UserCog, label: 'Equipe', path: '/team' },
  { icon: DollarSign, label: 'Financeiro', path: '/financial' },
  { icon: Settings, label: 'Configurações', path: '/settings' },
  { icon: LifeBuoy, label: 'Suporte', path: '/support' },
];

export default function Layout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Exemplo de como carregar as notificações; atualmente vazio como solicitado
  const notifications: any[] = []; 
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 280 }}
        className="fixed left-0 top-0 h-full bg-slate-900 text-slate-300 flex flex-col z-50 shadow-2xl"
      >
        {/* Logo Section */}
        <div className="h-20 flex items-center px-6 mb-4 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-transparent rounded-xl flex items-center justify-center flex-shrink-0">
               <img src="/logo.png" alt="Esthify" className="w-8 h-8 object-contain" />
            </div>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-white font-black text-xl tracking-tight"
              >
                Esthify
              </motion.span>
            )}
          </div>
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute right-4 top-6 w-8 h-8 bg-white text-slate-900 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors shadow-lg"
          >
            {isCollapsed ? <ChevronRight size={16} className="ml-0.5" /> : <ChevronLeft size={16} className="mr-0.5" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all group relative",
                  isActive 
                    ? "bg-white/10 text-white font-bold" 
                    : "text-slate-200 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon size={22} className={cn(isActive ? "text-white" : "text-slate-400 group-hover:text-white")} />
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    {item.label}
                  </motion.span>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 bg-brand-500 rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section (User & Logout) */}
        <div className="p-4 border-t border-white/5 space-y-2">
          {!isCollapsed && (
            <div className="px-2 py-3 bg-white/5 rounded-2xl flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-white/10 overflow-hidden text-slate-400">
                <User size={20} />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-white text-sm font-bold truncate">{user?.name || 'Clínica Pro'}</p>
                <p className="text-slate-500 text-xs truncate">Admin</p>
              </div>
            </div>
          )}
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all text-slate-400 font-medium"
          >
            <LogOut size={22} />
            {!isCollapsed && <span>Sair da conta</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main 
        className={cn(
          "flex-1 flex flex-col transition-all duration-300",
          isCollapsed ? "pl-20" : "pl-[280px]"
        )}
      >
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
           <div 
             className="flex items-center gap-4 bg-slate-50 border border-slate-100 px-4 py-2 rounded-2xl w-96 focus-within:ring-4 focus-within:ring-brand-500/5 focus-within:border-brand-500/20 transition-all cursor-text group"
             onClick={() => document.getElementById('global-search')?.focus()}
           >
             <Search size={18} className="text-slate-400 group-focus-within:text-brand-500 transition-colors" />
             <input 
               id="global-search"
               type="text" 
               placeholder="Pesquisar agendamento ou cliente..." 
               className="bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-400 w-full font-medium"
             />
           </div>

           <div className="flex items-center gap-3 relative">
             <button 
               onClick={() => setShowNotifications(!showNotifications)}
               className="relative w-11 h-11 flex items-center justify-center text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
             >
               <Bell size={22} />
               {notifications.length > 0 && (
                 <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-brand-500 rounded-full border-2 border-white" />
               )}
             </button>

             <AnimatePresence>
               {showNotifications && (
                 <motion.div
                   initial={{ opacity: 0, y: 10, scale: 0.95 }}
                   animate={{ opacity: 1, y: 0, scale: 1 }}
                   exit={{ opacity: 0, y: 10, scale: 0.95 }}
                   transition={{ duration: 0.2 }}
                   className="absolute top-14 right-0 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50"
                 >
                   <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                     <h3 className="font-black text-slate-900">Notificações</h3>
                   </div>
                   <div className="max-h-80 overflow-y-auto p-4">
                     {notifications.length > 0 ? (
                       notifications.map((notif, idx) => (
                         <div key={idx} className="mb-3 last:mb-0 pb-3 last:pb-0 border-b border-slate-50 last:border-0">
                           <p className="text-sm font-bold text-slate-800">{notif.title}</p>
                           <p className="text-xs text-slate-500 mt-0.5">{notif.date} às {notif.time}</p>
                         </div>
                       ))
                     ) : (
                       <div className="text-center py-6 text-slate-500 flex flex-col items-center justify-center">
                         <Bell size={24} className="text-slate-300 mb-2" />
                         <p className="text-sm font-medium">Sem notificações no momento.</p>
                       </div>
                     )}
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>
             <div className="w-[1px] h-6 bg-slate-200 mx-1" />
             <div className="flex items-center gap-3 ml-1">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 leading-tight">{user?.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Online</p>
                </div>
                <div 
                  className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-600 border border-slate-200 hover:bg-brand-50 hover:text-brand-500 hover:border-brand-200 transition-all overflow-hidden cursor-pointer" 
                  onClick={() => navigate('/settings')}
                >
                  {user?.name?.[0].toUpperCase() || 'U'}
                </div>
             </div>
           </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Modal de Confirmação de Logout */}
      <AnimatePresence>
        {showLogoutModal && (
          <>
            {/* Overlay com blur */}
            <motion.div
              key="logout-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
              onClick={() => setShowLogoutModal(false)}
            />

            {/* Modal */}
            <motion.div
              key="logout-modal"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="fixed inset-0 z-[101] flex items-center justify-center pointer-events-none"
            >
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm mx-4 p-8 pointer-events-auto">
                {/* Ícone */}
                <div className="flex items-center justify-center mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
                    <LogOut size={30} className="text-red-500" />
                  </div>
                </div>

                {/* Texto */}
                <div className="text-center mb-8">
                  <h2 className="text-xl font-black text-slate-900 mb-2">Sair da conta?</h2>
                  <p className="text-slate-500 text-sm leading-relaxed font-medium">
                    Tem certeza que deseja encerrar sua sessão? Você precisará fazer login novamente para acessar o sistema.
                  </p>
                </div>

                {/* Botões */}
                <div className="flex flex-col gap-3">
                  <button
                    onClick={confirmLogout}
                    className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl transition-all duration-200 shadow-lg shadow-red-500/20"
                  >
                    Sim, sair da conta
                  </button>
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all duration-200"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
