import fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { authRoutes } from './routes/auth.routes'
import { clinicRoutes } from './routes/clinic.routes'
import { patientRoutes } from './routes/patient.routes'
import { serviceRoutes } from './routes/service.routes'
import { membershipRoutes } from './routes/membership.routes'
import { appointmentRoutes } from './routes/appointment.routes'
import { transactionRoutes } from './routes/transaction.routes'
import { dashboardRoutes } from './routes/dashboard.routes'
import { packageRoutes } from './routes/package.routes'
import { ZodError } from 'zod'

const app = fastify({
  logger: true,
})

// Configuração do JWT
app.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev-secret',
})

// Decorator para Autenticação
app.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify()
  } catch (err) {
    reply.send(err)
  }
})

// CORS
app.register(cors, {
  origin: true, // Permitir todas as origens em desenvolvimento
})

// Registro de Rotas
app.register(authRoutes, { prefix: '/auth' })
app.register(clinicRoutes, { prefix: '/clinics' })
app.register(patientRoutes, { prefix: '/patients' })
app.register(serviceRoutes, { prefix: '/services' })
app.register(membershipRoutes, { prefix: '/memberships' })
app.register(appointmentRoutes, { prefix: '/appointments' })
app.register(transactionRoutes, { prefix: '/transactions' })
app.register(dashboardRoutes, { prefix: '/dashboard' })
app.register(packageRoutes, { prefix: '/packages' })

// Health Check
app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// Global Error Handler
app.setErrorHandler((error, _, reply) => {
  if (error instanceof ZodError) {
    return reply
      .status(400)
      .send({ message: 'Erro de validação.', issues: error.format() })
  }

  app.log.error(error)

  return reply.status(500).send({ message: 'Erro interno do servidor.' })
})

const PORT = Number(process.env.PORT) || 3333

app.listen({ port: PORT, host: '0.0.0.0' }).then(() => {
  console.log(`🚀 Esthify SaaS Server running on http://localhost:${PORT}`)
})

// Tipagem para o JWT e Decorator
declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: {
      sub: string
      role: string
    }
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any
  }
}
