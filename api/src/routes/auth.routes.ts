import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'

export async function authRoutes(app: FastifyInstance) {
  // Rota de Registro Global
  app.post('/signup', async (request, reply) => {
    const signupBodySchema = z.object({
      name: z.string(),
      email: z.string().email(),
      password: z.string().min(6),
    })

    const { name, email, password } = signupBodySchema.parse(request.body)

    const userWithSameEmail = await prisma.user.findUnique({
      where: { email },
    })

    if (userWithSameEmail) {
      return reply.status(400).send({ message: 'E-mail já cadastrado.' })
    }

    const passwordHash = await bcrypt.hash(password, 6)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    })

    return reply.status(201).send({ userId: user.id })
  })

  // Rota de Login Global
  app.post('/login', async (request, reply) => {
    const loginBodySchema = z.object({
      email: z.string().email(),
      password: z.string(),
    })

    const { email, password } = loginBodySchema.parse(request.body)

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return reply.status(401).send({ message: 'Credenciais inválidas.' })
    }

    const doesPasswordMatch = await bcrypt.compare(password, user.passwordHash)

    if (!doesPasswordMatch) {
      return reply.status(401).send({ message: 'Credenciais inválidas.' })
    }

    const token = await reply.jwtSign(
      {
        role: user.globalRole,
      },
      {
        sign: {
          sub: user.id,
        },
      }
    )

    return reply.status(200).send({ token })
  })

  // Perfil do Usuário Logado
  app.get('/me', { onRequest: [app.authenticate] }, async (request) => {
    const user = await prisma.user.findUnique({
      where: { id: request.user.sub },
      include: {
        memberships: {
          include: {
            clinic: true,
          },
        },
      },
    })

    return { user }
  })
}
