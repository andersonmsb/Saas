import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function clinicRoutes(app: FastifyInstance) {
  // Middleware de autenticação para todas as rotas de clínica
  app.addHook('onRequest', app.authenticate)

  // Criar Nova Clínica
  app.post('/', async (request, reply) => {
    const createClinicBodySchema = z.object({
      name: z.string().min(3),
      slug: z
        .string()
        .min(3)
        .regex(/^[a-z0-9-]+$/, {
          message: 'O slug deve conter apenas letras minúsculas, números e hífens.',
        }),
      email: z.string().email(),
      cnpj: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
    })

    const { name, slug, email, cnpj, phone, address } = createClinicBodySchema.parse(request.body)

    // Verificar se o slug já existe
    const clinicWithSameSlug = await prisma.clinic.findUnique({
      where: { slug },
    })

    if (clinicWithSameSlug) {
      return reply.status(400).send({ message: 'Este endereço (URL) já está em uso.' })
    }

    // Verificar se o email da clínica já existe
    const clinicWithSameEmail = await prisma.clinic.findUnique({
      where: { email },
    })

    if (clinicWithSameEmail) {
      return reply.status(400).send({ message: 'Este e-mail de clínica já está cadastrado.' })
    }

    // Transação: Criação da Clínica + Vínculo de Membro + Configurações
    try {
      const result = await prisma.$transaction(async (tx) => {
        // 1. Criar a Clínica
        const clinic = await tx.clinic.create({
          data: {
            name,
            slug,
            email,
            cnpj,
            phone,
            address,
          },
        })

        // 2. Criar as Configurações Iniciais da Clínica
        await tx.clinicSettings.create({
          data: {
            clinicId: clinic.id,
            appointmentSlot: 30, // Valor padrão de 30 minutos
          },
        })

        // 3. Vincular o usuário atual como ADMINISTRADOR
        await tx.clinicMembership.create({
          data: {
            clinicId: clinic.id,
            userId: request.user.sub,
            role: 'ADMIN',
          },
        })

        return clinic
      })

      return reply.status(201).send({
        message: 'Clínica criada com sucesso!',
        clinicId: result.id,
        slug: result.slug,
      })
    } catch (error) {
      app.log.error(error)
      return reply.status(500).send({ message: 'Erro ao criar clínica.' })
    }
  })

  // Listar clínicas do usuário logado
  app.get('/my-clinics', async (request) => {
    const memberships = await prisma.clinicMembership.findMany({
      where: {
        userId: request.user.sub,
      },
      include: {
        clinic: true,
      },
    })

    return {
      clinics: memberships.map((m) => ({
        id: m.clinic.id,
        name: m.clinic.name,
        slug: m.clinic.slug,
        role: m.role,
      })),
    }
  })

  // Buscar Configurações da Clínica
  app.get('/:id/settings', async (request) => {
    const getSettingsParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const { id } = getSettingsParamsSchema.parse(request.params)

    let settings = await prisma.clinicSettings.findUnique({
      where: { clinicId: id },
    })

    if (!settings) {
      settings = await prisma.clinicSettings.create({
        data: {
          clinicId: id,
          appointmentSlot: 30,
          businessHours: {
            monday: { start: '08:00', end: '18:00', active: true },
            tuesday: { start: '08:00', end: '18:00', active: true },
            wednesday: { start: '08:00', end: '18:00', active: true },
            thursday: { start: '08:00', end: '18:00', active: true },
            friday: { start: '08:00', end: '18:00', active: true },
            saturday: { start: '09:00', end: '13:00', active: false },
            sunday: { start: '09:00', end: '13:00', active: false },
          }
        }
      })
    }

    const clinic = await prisma.clinic.findUnique({
      where: { id },
      select: {
        name: true,
        email: true,
        phone: true,
        cnpj: true,
        address: true,
      }
    })

    return { settings, clinic }
  })

  // Atualizar Configurações da Clínica
  app.patch('/:id/settings', async (request) => {
    const updateSettingsParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const updateSettingsBodySchema = z.object({
      businessHours: z.any().optional(),
      appointmentSlot: z.number().min(15).max(120).optional(),
    })

    const { id } = updateSettingsParamsSchema.parse(request.params)
    const { businessHours, appointmentSlot } = updateSettingsBodySchema.parse(request.body)

    const settings = await prisma.clinicSettings.update({
      where: { clinicId: id },
      data: {
        businessHours: businessHours || undefined,
        appointmentSlot: appointmentSlot || undefined,
      },
    })

    return { settings }
  })

  // Atualizar Dados da Clínica
  app.patch('/:id', async (request, reply) => {
    const updateClinicParamsSchema = z.object({
      id: z.string().uuid(),
    })

    const updateClinicBodySchema = z.object({
      name: z.string().min(3).optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      cnpj: z.string().optional(),
      address: z.string().optional(),
    })

    const { id } = updateClinicParamsSchema.parse(request.params)
    const data = updateClinicBodySchema.parse(request.body)

    try {
      // Remover valores vazios que não passam no zod de e-mail e afins, substituindo por undefined para ignorar update
      const safeData = {
        name: data.name || undefined,
        email: data.email || undefined,
        phone: data.phone || undefined,
        cnpj: data.cnpj || undefined,
        address: data.address || undefined,
      }

      const clinic = await prisma.clinic.update({
        where: { id },
        data: safeData,
      })

      return { clinic }
    } catch (error) {
      app.log.error(error)
      return reply.status(500).send({ message: 'Erro ao atualizar dados da clínica.' })
    }
  })
}
