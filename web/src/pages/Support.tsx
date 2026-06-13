import { motion } from 'framer-motion';
import { 
  MessageCircle, 
  Mail, 
  HelpCircle, 
  ExternalLink, 
  Phone,
  Send,
  LifeBuoy
} from 'lucide-react';

export default function Support() {
  const supportChannels = [
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      description: 'Atendimento rápido e direto com nosso time técnico.',
      action: 'Conversar agora',
      link: 'https://wa.me/5500000000000',
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600'
    },
    {
      icon: Mail,
      title: 'E-mail',
      description: 'Envie suas dúvidas e sugestões detalhadas.',
      action: 'Enviar e-mail',
      link: 'mailto:suporte@esthify.com',
      color: 'bg-brand-500',
      textColor: 'text-brand-600'
    },
    {
      icon: HelpCircle,
      title: 'Central de Ajuda',
      description: 'Tutoriais e respostas para as perguntas mais comuns.',
      action: 'Acessar base',
      link: '#',
      color: 'bg-slate-900',
      textColor: 'text-slate-900'
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-brand-500 mb-2">
          <div className="p-2 bg-brand-500/10 rounded-xl">
            <LifeBuoy size={24} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">Canal de Suporte</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Como podemos ajudar?</h1>
        <p className="text-slate-600 text-lg font-medium">Escolha o canal de sua preferência ou envie uma mensagem direta abaixo.</p>
      </div>

      {/* Support Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {supportChannels.map((channel, idx) => {
          const Icon = channel.icon;
          return (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex flex-col h-full">
                <div className={`${channel.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-black/5`}>
                  <Icon size={28} className="text-white" />
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-2">{channel.title}</h3>
                <p className="text-slate-600 font-medium mb-8 flex-1">{channel.description}</p>
                <a 
                  href={channel.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-all duration-300"
                >
                  <span className="font-bold">{channel.action}</span>
                  <ExternalLink size={18} className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Contact Form & Info Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Form */}
        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 mb-8">Envie uma mensagem direta</h2>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-1">Assunto</label>
                <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer">
                  <option>Dúvida Técnica</option>
                  <option>Sugestão de Funcionalidade</option>
                  <option>Relatar Bug</option>
                  <option>Financeiro</option>
                  <option>Outros</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-1">Prioridade</label>
                <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-brand-500/20 transition-all cursor-pointer">
                  <option>Baixa</option>
                  <option>Média</option>
                  <option>Alta (Urgente)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-1">Sua Mensagem</label>
              <textarea 
                rows={5}
                placeholder="Descreva como podemos te ajudar..."
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-brand-500/20 transition-all resize-none"
              ></textarea>
            </div>

            <button className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-brand-600 transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-3 group">
              Enviar Solicitação
              <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </form>
        </div>

        {/* Info Area */}
        <div className="space-y-8">
          <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="w-14 h-14 bg-brand-500 rounded-2xl flex items-center justify-center">
                <Phone size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-black mb-2">Suporte por Telefone</h3>
                <p className="text-slate-400 font-medium mb-6">Disponível de Segunda a Sexta, das 09:00 às 18:00.</p>
                <div className="text-3xl font-black tracking-tight text-white">0800 123 4567</div>
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-brand-500/10 rounded-full blur-2xl" />
          </div>

          <div className="bg-brand-500/5 p-10 rounded-[3.5rem] border border-brand-500/10">
            <h3 className="text-xl font-black text-slate-900 mb-4">Dica do Time Esthify</h3>
            <p className="text-slate-600 font-medium leading-relaxed italic">
              "Para um atendimento mais ágil, sempre inclua prints da tela ou o nome do paciente/serviço que está gerando a dúvida. Isso nos ajuda a resolver seu problema muito mais rápido!"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
