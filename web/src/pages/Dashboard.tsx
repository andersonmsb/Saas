import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  XCircle, 
  ArrowUpRight, 
  MoreHorizontal,
  ChevronRight,
  TrendingDown,
  Sparkles
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { dashboardService } from '../services/api';
import { useClinic } from '../contexts/ClinicContext';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { currentClinic } = useClinic();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState<any>(null);

  const fetchData = useCallback(async () => {
    if (!currentClinic) return;
    setLoading(true);
    try {
      const data = await dashboardService.getStats(currentClinic.id);
      setStatsData(data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const StatCard = ({ title, value, change, icon: Icon, trend, color }: any) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex justify-between items-start mb-6">
        <div className={cn("p-4 rounded-2xl transition-colors", color || "bg-slate-900")}>
          <Icon size={24} className={cn(color ? "text-white" : "text-white")} />
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black px-3 py-1.5 rounded-full border",
          trend === 'up' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
        )}>
          {trend === 'up' ? <ArrowUpRight size={12} /> : <TrendingDown size={12} />}
          {change}%
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] mb-1">{title}</p>
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">
          {loading ? "..." : value}
        </h3>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-1">Painel Executivo</h1>
          <p className="text-slate-400 font-black text-xs uppercase tracking-widest mb-1">
            {format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <p className="text-slate-500 font-medium text-lg">Bem-vindo(a) de volta, <span className="text-brand-500 font-bold">{currentClinic?.name || 'sua clínica'}</span>.</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Sincronizado</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          title="Agendamentos Hoje" 
          value={statsData?.appointmentsToday || '0'} 
          change="+12.5" 
          trend="up" 
          icon={Calendar} 
        />
        <StatCard 
          title="Novos Clientes" 
          value={statsData?.newPatientsMonth || '0'} 
          change="+4.2" 
          trend="up" 
          icon={Users} 
        />
        <StatCard 
            title="Faturamento Diário" 
            value={`R$ ${(statsData?.dailyRevenue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
            change="+18.7" 
            trend="up" 
            icon={TrendingUp} 
        />
        <StatCard 
            title="Taxa de Cancelamento" 
            value={`${statsData?.cancellationRate || '0.0'}%`} 
            change="-2.1" 
            trend="down" 
            icon={XCircle} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-12 relative z-10">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">Desempenho Semanal</h2>
              <p className="text-slate-600 font-medium">Faturamento confirmado nos últimos 7 dias.</p>
            </div>
            <div className="flex items-center gap-2">
               <div className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                 Atualizado agora
               </div>
            </div>
          </div>
          
          <div className="h-[380px] w-full relative z-10">
            {loading ? (
              <div className="w-full h-full bg-slate-50 animate-pulse rounded-3xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={statsData?.weeklyRevenue || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 800 }}
                    dy={15}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 10, fontWeight: 700 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '20px', padding: '16px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#fff', fontWeight: '900', fontSize: '14px' }}
                    labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.1em' }}
                    formatter={(v: any) => [`R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Receita']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="valor" 
                    stroke="#3b82f6" 
                    strokeWidth={6}
                    fillOpacity={1} 
                    fill="url(#colorValue)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          
          {/* Subtle background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50/50 rounded-full blur-3xl -mr-32 -mt-32" />
        </div>

        {/* Action Sidebar */}
        <div className="space-y-8">
          {/* Proactive Card */}
          <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="w-14 h-14 bg-brand-500 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:scale-110 transition-transform">
                <Sparkles size={28} className="text-white" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black leading-tight">Configurar Próximos Passos</h2>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">
                  Você ainda tem <span className="text-white font-bold">{statsData?.pendingAppointmentsToday || 0} agendamentos</span> aguardando confirmação hoje.
                </p>
              </div>
              <button 
                className="w-full bg-white text-slate-900 font-black py-4 rounded-2xl hover:bg-brand-50 transition-all flex items-center justify-center gap-2 group/btn"
              >
                Confirmar Todos
                <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
            {/* Background art */}
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-brand-500/10 rounded-full blur-2xl" />
          </div>

          {/* Activity/Alert Card */}
          <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-slate-900" />
                <p className="text-[10px] font-black uppercase text-slate-900 tracking-widest">Status da Clínica</p>
              </div>
              <h3 className="text-xl font-black text-slate-900">Ocupação em Alta</h3>
              <p className="text-slate-500 text-sm font-medium mt-1">Sua agenda para amanhã está quase cheia (85%).</p>
            </div>
            
            <div className="space-y-4">
              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-brand-500"
                />
              </div>
              <button 
                className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all text-sm"
              >
                Ver Agenda Completa
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
