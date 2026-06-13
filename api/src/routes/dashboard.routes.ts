import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { startOfDay, endOfDay, startOfMonth, endOfMonth, subDays, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export async function dashboardRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  app.get('/stats', async (request) => {
    const statsQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = statsQuerySchema.parse(request.query)
    const today = new Date()
    const startOfToday = startOfDay(today)
    const endOfToday = endOfDay(today)
    const startOfMnth = startOfMonth(today)
    const endOfMnth = endOfMonth(today)

    // 1. Agendamentos de Hoje
    const appointmentsToday = await prisma.appointment.count({
      where: {
        clinicId,
        startTime: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    })

    // 2. Novos Clientes no Mês
    const newPatientsMonth = await prisma.patient.count({
      where: {
        clinicId,
        createdAt: {
          gte: startOfMnth,
          lte: endOfMnth,
        },
      },
    })

    // 3. Faturamento Diário (Receitas Confirmadas Hoje)
    const confirmedTransactionsToday = await prisma.transaction.aggregate({
      where: {
        clinicId,
        type: 'INCOME',
        status: 'CONFIRMED',
        date: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
      _sum: {
        amount: true,
      },
    })

    const dailyRevenue = Number(confirmedTransactionsToday._sum.amount || 0)

    // 4. Taxa de Cancelamento (Mês Atual)
    const totalAppointmentsMonth = await prisma.appointment.count({
      where: {
        clinicId,
        startTime: {
          gte: startOfMnth,
          lte: endOfMnth,
        },
      },
    })

    const cancelledAppointmentsMonth = await prisma.appointment.count({
      where: {
        clinicId,
        status: 'CANCELLED',
        startTime: {
          gte: startOfMnth,
          lte: endOfMnth,
        },
      },
    })

    const cancellationRate = totalAppointmentsMonth > 0 
      ? (cancelledAppointmentsMonth / totalAppointmentsMonth) * 100 
      : 0

    // 5. Desempenho Semanal (Últimos 7 dias)
    const weeklyRevenue = []
    
    for (let i = 6; i >= 0; i--) {
      const targetDate = subDays(today, i)
      const start = startOfDay(targetDate)
      const end = endOfDay(targetDate)

      const dailySum = await prisma.transaction.aggregate({
        where: {
          clinicId,
          type: 'INCOME',
          status: 'CONFIRMED',
          date: {
            gte: start,
            lte: end,
          },
        },
        _sum: {
          amount: true,
        },
      })

      weeklyRevenue.push({
        name: format(targetDate, 'EEE', { locale: ptBR }),
        valor: Number(dailySum._sum.amount || 0),
      })
    }

    // 6. Agendamentos Pendentes Hoje (Aguardando Confirmação)
    const pendingAppointmentsToday = await prisma.appointment.count({
      where: {
        clinicId,
        status: 'SCHEDULED',
        startTime: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    })

    return {
      appointmentsToday,
      newPatientsMonth,
      dailyRevenue,
      cancellationRate: cancellationRate.toFixed(1),
      weeklyRevenue,
      pendingAppointmentsToday,
    }
  })
}
