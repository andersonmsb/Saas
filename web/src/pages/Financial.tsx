import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Search, 
  Filter, 
  Download,
  FileText,
  Table,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Plus,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useClinic } from '../contexts/ClinicContext';
import { transactionService } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function Financial() {
  const { currentClinic } = useClinic();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [category, setCategory] = useState('GERAL');

  const fetchData = useCallback(async () => {
    if (!currentClinic) return;
    setLoading(true);
    try {
      const [list, summaryData, chart] = await Promise.all([
        transactionService.list(currentClinic.id),
        transactionService.getSummary(currentClinic.id),
        transactionService.getChartData(currentClinic.id),
      ]);
      setTransactions(list);
      setSummary(summaryData);
      setChartData(chart.chartData || []);
    } catch (error) {
      console.error('Erro ao buscar dados financeiros:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateTransaction = async () => {
    if (!currentClinic || !description || !amount) return;
    try {
      await transactionService.create({
        description,
        amount: Number(amount),
        type,
        category,
        clinicId: currentClinic.id,
        status: 'CONFIRMED',
      });
      setIsModalOpen(false);
      setDescription(''); setAmount('');
      fetchData();
    } catch (error) {
      console.error('Erro ao criar lançamento:', error);
    }
  };

  const handleConfirmTransaction = async (id: string) => {
    try {
      await transactionService.confirm(id);
      fetchData();
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Data,Descrição,Categoria,Tipo,Valor,Status'];
    const rows = transactions.map(tx =>
      [
        format(new Date(tx.date), 'dd/MM/yyyy'),
        `"${tx.description}"`,
        tx.category,
        tx.type === 'INCOME' ? 'Receita' : 'Despesa',
        Number(tx.amount).toFixed(2).replace('.', ','),
        tx.status === 'CONFIRMED' ? 'Confirmado' : 'Pendente',
      ].join(',')
    );
    const csv = [...headers, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `esthify-financeiro-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const handleExportPDF = () => {
    const printContent = `
      <html><head>
        <title>Esthify - Relatório Financeiro</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
          h1 { font-size: 28px; font-weight: 900; margin-bottom: 4px; }
          .subtitle { color: #64748b; margin-bottom: 32px; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
          .card { background: #f8fafc; border-radius: 16px; padding: 24px; border: 1px solid #e2e8f0; }
          .card-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #94a3b8; margin-bottom: 8px; }
          .card-value { font-size: 24px; font-weight: 900; color: #0f172a; }
          .card-change { font-size: 12px; margin-top: 8px; }
          .positive { color: #10b981; } .negative { color: #ef4444; }
        </style>
      </head><body>
        <h1>Relatório Financeiro</h1>
        <p class="subtitle">Esthify · ${format(new Date(), "'Gerado em' dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
        <div class="grid">
          <div class="card">
            <div class="card-label">Saldo do Mês</div>
            <div class="card-value">R$ ${(summary?.current?.balance || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            <div class="card-change ${(summary?.changes?.balance || 0) >= 0 ? 'positive' : 'negative'}">
              ${(summary?.changes?.balance || 0) >= 0 ? '▲' : '▼'} ${Math.abs(summary?.changes?.balance || 0).toFixed(1)}% vs mês anterior
            </div>
          </div>
          <div class="card">
            <div class="card-label">Receitas Confirmadas</div>
            <div class="card-value">R$ ${(summary?.current?.income || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            <div class="card-change ${(summary?.changes?.income || 0) >= 0 ? 'positive' : 'negative'}">
              ${(summary?.changes?.income || 0) >= 0 ? '▲' : '▼'} ${Math.abs(summary?.changes?.income || 0).toFixed(1)}% vs mês anterior
            </div>
          </div>
          <div class="card">
            <div class="card-label">Despesas Totais</div>
            <div class="card-value">R$ ${(summary?.current?.expenses || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            <div class="card-change ${(summary?.changes?.expenses || 0) <= 0 ? 'positive' : 'negative'}">
              ${(summary?.changes?.expenses || 0) >= 0 ? '▲' : '▼'} ${Math.abs(summary?.changes?.expenses || 0).toFixed(1)}% vs mês anterior
            </div>
          </div>
        </div>
        <p style="color: #94a3b8; font-size: 12px;">Este relatório é gerado automaticamente pelo Esthify e reflete os dados do mês atual.</p>
      </body></html>
    `;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(printContent);
      win.document.close();
      win.print();
    }
  };

  const filteredTxs = transactions.filter(tx =>
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatCard = ({ label, value, change, isExpense = false }: any) => {
    const isPositive = isExpense ? change <= 0 : change >= 0;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
      >
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
            isExpense ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"
          )}>
            {isExpense ? <ArrowDownCircle size={24} /> : <ArrowUpCircle size={24} />}
          </div>
          {change !== undefined && !isNaN(change) && (
            <div className={cn(
              "flex items-center gap-1 text-[10px] font-black px-3 py-1.5 rounded-full border",
              isPositive
                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                : "bg-rose-50 text-rose-600 border-rose-100"
            )}>
              {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {Math.abs(change).toFixed(1)}%
            </div>
          )}
        </div>
        <p className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">{label}</p>
        {loading ? (
          <div className="h-8 w-32 bg-slate-100 animate-pulse rounded-lg" />
        ) : (
          <h3 className="text-2xl font-black text-slate-900">
            R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h3>
        )}
        {change !== undefined && !isNaN(change) && (
          <p className="text-[10px] font-black text-slate-900/40 mt-1 uppercase tracking-wider">vs mês anterior</p>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-8 text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financeiro</h1>
          <p className="text-slate-900 font-bold">Controle seu fluxo de caixa e projeções.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-900 text-slate-900 font-black text-sm shadow-sm hover:bg-slate-50 transition-all peer">
              <Download size={18} />
              Exportar
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl border border-slate-100 shadow-xl z-10 opacity-0 pointer-events-none peer-focus:opacity-100 peer-focus:pointer-events-auto">
              <button onClick={handleExportPDF} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 rounded-t-2xl transition-colors">
                <FileText size={16} className="text-brand-500" /> PDF (Resumo Visual)
              </button>
              <button onClick={handleExportCSV} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 rounded-b-2xl transition-colors border-t border-slate-50">
                <Table size={16} className="text-emerald-500" /> CSV (Detalhado)
              </button>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/10 hover:bg-brand-600 transition-all active:scale-95"
          >
            <Plus size={18} />
            Novo Lançamento
          </button>
        </div>
      </div>

      {/* Balance Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden"
      >
        <div className="relative z-10">
          <p className="text-slate-200 text-xs font-black uppercase tracking-widest mb-2">Saldo do Mês Atual</p>
          {loading ? (
            <div className="h-12 w-52 bg-white/10 animate-pulse rounded-2xl" />
          ) : (
            <div className="flex items-end gap-6">
              <h2 className="text-5xl font-black">
                R$ {(summary?.current?.balance || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h2>
              {summary?.changes?.balance !== undefined && (
                <div className={cn(
                  "flex items-center gap-1 text-sm font-black px-4 py-2 rounded-full mb-1",
                  summary.changes.balance >= 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                )}>
                  {summary.changes.balance >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  {Math.abs(summary.changes.balance).toFixed(1)}% vs mês anterior
                </div>
              )}
            </div>
          )}
          <p className="text-slate-300 text-sm font-bold mt-2">
            Projeção com pendentes: R$ {((summary?.current?.income || 0) + (summary?.current?.pending || 0) - (summary?.current?.expenses || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="absolute -right-8 -top-8 w-48 h-48 bg-brand-500/15 blur-[80px] rounded-full" />
        <div className="absolute -left-4 -bottom-4 w-32 h-32 bg-indigo-500/10 blur-[60px] rounded-full" />
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Receitas Confirmadas"
          value={summary?.current?.income || 0}
          change={summary?.changes?.income}
        />
        <StatCard
          label="Receitas Pendentes"
          value={summary?.current?.pending || 0}
          change={undefined}
        />
        <StatCard
          label="Despesas Totais"
          value={summary?.current?.expenses || 0}
          change={summary?.changes?.expenses}
          isExpense
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
        >
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center mb-4">
            <TrendingUp size={24} />
          </div>
          <p className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">Taxa de Crescimento</p>
          {loading ? (
            <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-lg" />
          ) : (
            <h3 className={cn(
              "text-2xl font-black",
              (summary?.changes?.income || 0) >= 0 ? "text-emerald-600" : "text-rose-600"
            )}>
              {(summary?.changes?.income || 0) >= 0 ? '+' : ''}{(summary?.changes?.income || 0).toFixed(1)}%
            </h3>
          )}
          <p className="text-[10px] font-black text-slate-900/40 mt-1 uppercase tracking-wider">Receita vs mês anterior</p>
        </motion.div>
      </div>

      {/* Chart */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-black text-slate-900">Comparativo: Receitas vs Despesas</h2>
            <p className="text-sm text-slate-700 font-bold">Últimos 6 meses — valores confirmados</p>
          </div>
        </div>
        <div className="h-[280px]">
          {loading ? (
            <div className="w-full h-full bg-slate-50 animate-pulse rounded-[1.5rem]" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={20} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} dy={8} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '16px', padding: '12px' }}
                  itemStyle={{ color: '#fff', fontWeight: 'bold', fontSize: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }}
                  formatter={(v: any) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{value}</span>}
                />
                <Bar dataKey="receita" name="Receitas" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="despesa" name="Despesas" fill="#f43f5e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-black text-slate-900">Histórico de Lançamentos</h2>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl flex-1 sm:w-64">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Buscar lançamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none text-sm text-slate-900 font-bold w-full"
              />
            </div>
            <button className="p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all border border-slate-100">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Descrição</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Categoria</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Data</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Valor</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTxs.length > 0 ? filteredTxs.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        tx.type === 'INCOME' ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                      )}>
                        {tx.type === 'INCOME' ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
                      </div>
                      <span className="text-sm font-bold text-slate-900">{tx.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-900 rounded-lg text-xs font-black text-white tracking-wider">{tx.category}</span>
                  </td>
                  <td className="px-8 py-5 text-sm font-black text-slate-900">
                    {format(new Date(tx.date), "dd 'de' MMM", { locale: ptBR })}
                  </td>
                  <td className={cn("px-8 py-5 text-sm font-black", tx.type === 'INCOME' ? "text-emerald-600" : "text-rose-600")}>
                    {tx.type === 'INCOME' ? '+' : '-'} R$ {Number(tx.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-8 py-5">
                    {tx.status === 'CONFIRMED' ? (
                      <div className="flex items-center gap-1.5 text-white bg-slate-900 px-3 py-1 rounded-full text-[10px] font-black w-fit border border-slate-900 uppercase tracking-wide">
                        <CheckCircle2 size={12} /> Confirmado
                      </div>
                    ) : (
                      <button onClick={() => handleConfirmTransaction(tx.id)} className="flex items-center gap-1.5 text-white bg-amber-500 px-3 py-1 rounded-full text-[10px] font-black w-fit border border-amber-600 uppercase tracking-wide hover:bg-amber-600 transition-colors">
                        <Clock size={12} /> Pendente
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center text-slate-400 font-medium">Nenhum lançamento encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Lançamento */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col">
              <div className="p-8 pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Novo Lançamento</h2>
                  <p className="text-slate-700 font-bold">Registre uma receita ou despesa avulsa.</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-all"><X size={20} /></button>
              </div>

              <div className="p-8 space-y-5">
                <div className="flex p-1 bg-slate-50 rounded-2xl border border-slate-100">
                  <button onClick={() => setType('INCOME')} className={cn("flex-1 py-3 rounded-xl font-bold text-sm transition-all", type === 'INCOME' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Receita</button>
                  <button onClick={() => setType('EXPENSE')} className={cn("flex-1 py-3 rounded-xl font-bold text-sm transition-all", type === 'EXPENSE' ? "bg-white text-rose-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Despesa</button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrição</label>
                  <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Aluguel da sala" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valor</label>
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoria</label>
                    <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ex: Aluguel" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none" />
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50">
                <button onClick={handleCreateTransaction} className={cn("w-full font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95", type === 'INCOME' ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600" : "bg-rose-500 text-white shadow-rose-500/20 hover:bg-rose-600")}>
                  Salvar Lançamento
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
