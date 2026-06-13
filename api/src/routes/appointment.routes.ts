import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function appointmentRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar agendamentos da clínica
  app.get('/', async (request) => {
    const listAppointmentsQuerySchema = z.object({
      clinicId: z.string().uuid(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    })

    const { clinicId, startDate, endDate } = listAppointmentsQuerySchema.parse(request.query)

    const appointments = await prisma.appointment.findMany({
      where: {
        clinicId,
        startTime: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined,
        },
      },
      include: {
        patient: true,
        service: true,
        professional: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { startTime: 'asc' },
    })

    return { appointments }
  })

  // Criar novo agendamento
  app.post('/', async (request, reply) => {
    const createAppointmentBodySchema = z.object({
      startTime: z.string(),
      endTime: z.string(),
      patientId: z.string().uuid(),
      professionalId: z.string().uuid(),
      serviceId: z.string().uuid(),
      clinicId: z.string().uuid(),
      notes: z.string().optional(),
      patientPackageId: z.string().uuid().optional(),
    })

    const data = createAppointmentBodySchema.parse(request.body)

    const appointment = await prisma.appointment.create({
      data: {
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        patientId: data.patientId,
        professionalId: data.professionalId,
        serviceId: data.serviceId,
        clinicId: data.clinicId,
        notes: data.notes,
        patientPackageId: data.patientPackageId,
      },
    })

    return reply.status(201).send({ appointmentId: appointment.id })
  })

  // Finalizar agendamento (Gera Transação Automática)
  app.patch('/:id/complete', async (request, reply) => {
    const completeParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = completeParamsSchema.parse(request.params)

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      select: {
        id: true,
        clinicId: true,
        patientPackageId: true,
        service: {
          select: { name: true, price: true },
        },
      },
    })

    if (!appointment) {
      return reply.status(404).send({ message: 'Agendamento não encontrado.' })
    }

    try {
      await prisma.$transaction(async (tx) => {
        // 1. Atualizar agendamento para COMPLETED
        await tx.appointment.update({
          where: { id },
          data: { status: 'COMPLETED' },
        })

        // 2. Se houver pacote vinculado, decrementar sessões
        if (appointment.patientPackageId) {
          const patientPkg = await tx.patientPackage.findUnique({
            where: { id: appointment.patientPackageId! }
          })

          if (patientPkg && patientPkg.remainingSessions > 0) {
            const nextRemaining = patientPkg.remainingSessions - 1
            await tx.patientPackage.update({
              where: { id: appointment.patientPackageId! },
              data: {
                remainingSessions: nextRemaining,
                status: nextRemaining === 0 ? 'EXHAUSTED' : 'ACTIVE'
              }
            })
          }
        }

        // 3. Criar ou Atualizar Transação
        const description = `Atendimento: ${appointment.service.name}`

        await tx.transaction.upsert({
          where: { appointmentId: id },
          update: {
            status: 'PENDING',
          },
          create: {
            amount: appointment.service.price,
            type: 'INCOME',
            description,
            category: 'SERVIÇO',
            status: 'PENDING',
            clinicId: appointment.clinicId,
            appointmentId: id,
            date: new Date(),
          },
        })
      })

      return { message: 'Agendamento finalizado e transação registrada.' }
    } catch (error) {
      app.log.error(error)
      return reply.status(500).send({ message: 'Erro ao finalizar agendamento.' })
    }
  })

  // Deletar agendamento
  app.delete('/:id', async (request, reply) => {
    const deleteParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = deleteParamsSchema.parse(request.params)

    await prisma.appointment.delete({
      where: { id },
    })

    return reply.status(204).send()
  })
}
