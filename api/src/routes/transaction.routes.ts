import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function transactionRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar transações
  app.get('/', async (request) => {
    const listTransactionsQuerySchema = z.object({
      clinicId: z.string().uuid(),
      type: z.enum(['INCOME', 'EXPENSE']).optional(),
      status: z.string().optional(),
    })

    const { clinicId, type, status } = listTransactionsQuerySchema.parse(request.query)

    const transactions = await prisma.transaction.findMany({
      where: {
        clinicId,
        type: type || undefined,
        status: status || undefined,
      },
      orderBy: { date: 'desc' },
    })

    return { transactions }
  })

  // Criar transação manual (ex: Despesa)
  app.post('/', async (request, reply) => {
    const createTransactionBodySchema = z.object({
      amount: z.number().positive(),
      type: z.enum(['INCOME', 'EXPENSE']),
      description: z.string().min(3),
      category: z.string().optional(),
      date: z.string().optional(),
      clinicId: z.string().uuid(),
      status: z.enum(['PENDING', 'CONFIRMED']).default('CONFIRMED'),
    })

    const data = createTransactionBodySchema.parse(request.body)

    const transaction = await prisma.transaction.create({
      data: {
        amount: data.amount,
        type: data.type,
        description: data.description,
        category: data.category || 'GERAL',
        status: data.status,
        clinicId: data.clinicId,
        date: data.date ? new Date(data.date) : new Date(),
      },
    })

    return reply.status(201).send({ transactionId: transaction.id })
  })

  // Sumário Financeiro (Saldo Real vs Projeção)
  app.get('/summary', async (request) => {
    const summaryQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = summaryQuerySchema.parse(request.query)

    const now = new Date()
    const firstDayCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    const transactions = await prisma.transaction.findMany({
      where: { clinicId },
    })

    const calculateStats = (txs: any[]) => {
      const income = txs.filter(t => t.type === 'INCOME' && t.status === 'CONFIRMED').reduce((a, c) => a + Number(c.amount), 0)
      const pending = txs.filter(t => t.type === 'INCOME' && t.status === 'PENDING').reduce((a, c) => a + Number(c.amount), 0)
      const expenses = txs.filter(t => t.type === 'EXPENSE' && t.status === 'CONFIRMED').reduce((a, c) => a + Number(c.amount), 0)
      return { income, pending, expenses, balance: income - expenses }
    }

    const currentMonthTxs = transactions.filter(t => new Date(t.date) >= firstDayCurrentMonth)
    const lastMonthTxs = transactions.filter(t => new Date(t.date) >= firstDayLastMonth && new Date(t.date) < firstDayCurrentMonth)

    const currentStats = calculateStats(currentMonthTxs)
    const lastStats = calculateStats(lastMonthTxs)

    const calculateChange = (current: number, last: number) => {
      if (last === 0) return current > 0 ? 100 : 0
      return ((current - last) / last) * 100
    }

    return {
      current: currentStats,
      changes: {
        income: calculateChange(currentStats.income, lastStats.income),
        expenses: calculateChange(currentStats.expenses, lastStats.expenses),
        balance: calculateChange(currentStats.balance, lastStats.balance),
      },
      // Dados globais para compatibilidade legada se necessário
      confirmedIncome: transactions.filter(t => t.type === 'INCOME' && t.status === 'CONFIRMED').reduce((a, c) => a + Number(c.amount), 0),
      pendingIncome: transactions.filter(t => t.type === 'INCOME' && t.status === 'PENDING').reduce((a, c) => a + Number(c.amount), 0),
      confirmedExpenses: transactions.filter(t => t.type === 'EXPENSE' && t.status === 'CONFIRMED').reduce((a, c) => a + Number(c.amount), 0),
    }
  })

  // Dados para Gráfico Financeiro
  app.get('/chart', async (request) => {
    const chartQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = chartQuerySchema.parse(request.query)

    // Pegar últimos 6 meses para o gráfico
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    sixMonthsAgo.setDate(1)

    const transactions = await prisma.transaction.findMany({
      where: {
        clinicId,
        date: { gte: sixMonthsAgo },
        status: 'CONFIRMED',
      },
    })

    // Agrupar por mês
    const chartData = Array.from({ length: 6 }).map((_, i) => {
      const date = new Date()
      date.setMonth(date.getMonth() - (5 - i))
      const monthLabel = date.toLocaleString('pt-BR', { month: 'short' })
      
      const monthTxs = transactions.filter(t => {
        const d = new Date(t.date)
        return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear()
      })

      return {
        name: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
        receita: monthTxs.filter(t => t.type === 'INCOME').reduce((a, c) => a + Number(c.amount), 0),
        despesa: monthTxs.filter(t => t.type === 'EXPENSE').reduce((a, c) => a + Number(c.amount), 0),
      }
    })

    return { chartData }
  })

  // Confirmar Transação Pendente
  app.patch('/:id/confirm', async (request, reply) => {
    const confirmParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = confirmParamsSchema.parse(request.params)

    await prisma.transaction.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    })

    return { message: 'Transação confirmada com sucesso.' }
  })
}
