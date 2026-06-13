import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function serviceRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar serviços da clínica
  app.get('/', async (request) => {
    const listServicesQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = listServicesQuerySchema.parse(request.query)

    const services = await prisma.service.findMany({
      where: { clinicId },
      orderBy: { name: 'asc' },
    })

    return { services }
  })

  // Criar novo serviço
  app.post('/', async (request, reply) => {
    const createServiceBodySchema = z.object({
      name: z.string().min(3),
      description: z.string().optional(),
      price: z.number().positive(),
      durationMinutes: z.number().int().positive(),
      category: z.string().optional(),
      clinicId: z.string().uuid(),
    })

    const { name, description, price, durationMinutes, category, clinicId } = createServiceBodySchema.parse(request.body)

    const service = await prisma.service.create({
      data: {
        name,
        description,
        price,
        durationMinutes,
        category,
        clinicId,
      },
    })

    return reply.status(201).send({ serviceId: service.id })
  })

  // Atualizar serviço
  app.patch('/:id', async (request) => {
    const updateServiceParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const updateServiceBodySchema = z.object({
      name: z.string().min(3).optional(),
      description: z.string().optional(),
      price: z.number().positive().optional(),
      durationMinutes: z.number().int().positive().optional(),
      category: z.string().optional(),
    })

    const { id } = updateServiceParamsSchema.parse(request.params)
    const data = updateServiceBodySchema.parse(request.body)

    const service = await prisma.service.update({
      where: { id },
      data,
    })

    return { service }
  })

  // Excluir serviço
  app.delete('/:id', async (request, reply) => {
    const deleteServiceParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = deleteServiceParamsSchema.parse(request.params)

    await prisma.service.delete({
      where: { id },
    })

    return reply.status(204).send()
  })
}
