import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function patientRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar pacientes da clínica
  app.get('/', async (request) => {
    const listPatientsQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = listPatientsQuerySchema.parse(request.query)

    const patients = await prisma.patient.findMany({
      where: { clinicId },
      orderBy: { name: 'asc' },
    })

    return { patients }
  })

  // Criar novo paciente
  app.post('/', async (request, reply) => {
    const createPatientBodySchema = z.object({
      name: z.string().min(3),
      email: z.string().email().nullable().optional(),
      phone: z.string().nullable().optional(),
      clinicId: z.string().uuid(),
    })

    const { name, email, phone, clinicId } = createPatientBodySchema.parse(request.body)

    const patient = await prisma.patient.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        clinicId,
      },
    })

    return reply.status(201).send({ patientId: patient.id })
  })

  // Obter detalhes do paciente
  app.get('/:id', async (request, reply) => {
    const getPatientParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = getPatientParamsSchema.parse(request.params)

    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: {
          orderBy: { startTime: 'desc' },
          include: {
            service: true,
          }
        },
        patientPackages: {
          include: {
            package: true,
          }
        }
      }
    })

    if (!patient) {
      return reply.status(404).send({ message: 'Paciente não encontrado.' })
    }

    return { patient }
  })
}
