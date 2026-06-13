import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function packageRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar pacotes da clínica
  app.get('/', async (request) => {
    const listPackagesQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = listPackagesQuerySchema.parse(request.query)

    const packages = await prisma.servicePackage.findMany({
      where: { clinicId },
      orderBy: { createdAt: 'desc' },
    })

    return { packages }
  })

  // Criar pacote base
  app.post('/', async (request, reply) => {
    const createPackageBodySchema = z.object({
      name: z.string().min(3),
      description: z.string().optional().nullable(),
      price: z.number().positive(),
      sessionsCount: z.number().int().positive(),
      clinicId: z.string().uuid(),
    })

    const { name, description, price, sessionsCount, clinicId } = createPackageBodySchema.parse(request.body)

    const servicePackage = await prisma.servicePackage.create({
      data: {
        name,
        description: description || null,
        price,
        sessionsCount,
        clinicId,
      },
    })

    return reply.status(201).send({ packageId: servicePackage.id })
  })

  // Atribuir/Vender pacote ao paciente
  app.post('/assign', async (request, reply) => {
    const assignPackageBodySchema = z.object({
      patientId: z.string().uuid(),
      packageId: z.string().uuid(),
    })

    const { patientId, packageId } = assignPackageBodySchema.parse(request.body)

    const servicePackage = await prisma.servicePackage.findUnique({
      where: { id: packageId },
    })

    if (!servicePackage) {
      return reply.status(404).send({ message: 'Pacote não encontrado.' })
    }

    const patientPackage = await prisma.patientPackage.create({
      data: {
        patientId,
        packageId,
        remainingSessions: servicePackage.sessionsCount,
        status: 'ACTIVE',
      },
    })

    return reply.status(201).send({ patientPackageId: patientPackage.id })
  })
}
