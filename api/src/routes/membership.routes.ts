import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function membershipRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate)

  // Listar membros (profissionais) da clínica
  app.get('/', async (request) => {
    const listMembersQuerySchema = z.object({
      clinicId: z.string().uuid(),
    })

    const { clinicId } = listMembersQuerySchema.parse(request.query)

    const memberships = await prisma.clinicMembership.findMany({
      where: { clinicId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return {
      members: memberships.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
      })),
    }
  })

  // Adicionar membro (profissional)
  app.post('/', async (request, reply) => {
    const createMemberBodySchema = z.object({
      name: z.string().min(3),
      email: z.string().email(),
      password: z.string().min(6), // Senha provisória
      role: z.enum(['ADMIN', 'PROFESSIONAL', 'RECEPTIONIST']).default('PROFESSIONAL'),
      clinicId: z.string().uuid(),
    })

    const { name, email, password, role, clinicId } = createMemberBodySchema.parse(request.body)

    // Verificar se o email já existe no sistema (Unicidade Global)
    const userWithSameEmail = await prisma.user.findUnique({
      where: { email },
    })

    let user = userWithSameEmail

    if (!user) {
      // Criar usuário se não existir
      const bcrypt = require('bcryptjs')
      const passwordHash = await bcrypt.hash(password, 6)

      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
        },
      })
    } else {
      // Se usuário já existe, verificar se já é membro desta clínica
      const existingMembership = await prisma.clinicMembership.findUnique({
        where: {
          userId_clinicId: {
            userId: user.id,
            clinicId,
          },
        },
      })

      if (existingMembership) {
        return reply.status(400).send({ message: 'Este usuário já é membro desta clínica.' })
      }
    }

    // Vincular usuário à clínica
    await prisma.clinicMembership.create({
      data: {
        userId: user.id,
        clinicId,
        role,
      },
    })

    return reply.status(201).send({ userId: user.id })
  })

  // Remover membro da clínica
  app.delete('/:clinicId/:userId', async (request, reply) => {
    const deleteMemberParamsSchema = z.object({
      clinicId: z.string().uuid(),
      userId: z.string().uuid(),
    })

    const { clinicId, userId } = deleteMemberParamsSchema.parse(request.params)

    // Impedir que o usuário se remova se ele for o único admin (opcional, mas bom)
    // Para simplificar o MVP, vamos apenas remover o vínculo
    await prisma.clinicMembership.delete({
      where: {
        userId_clinicId: {
          userId,
          clinicId,
        },
      },
    })

    return reply.status(204).send()
  })
}
