import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando criação de dados de teste...');

  // 1. Pegar a primeira clínica disponível
  const clinic = await prisma.clinic.findFirst();
  if (!clinic) {
    console.log('Nenhuma clínica encontrada. Crie uma conta primeiro!');
    return;
  }

  // 2. Criar membro da equipe
  const member = await prisma.user.create({
    data: {
      name: 'Dra. Carla Mendes',
      email: `carla.${Date.now()}@teste.com`,
      passwordHash: 'fakehash123',
      memberships: {
        create: {
          role: 'PROFESSIONAL',
          clinicId: clinic.id
        }
      }
    }
  });
  console.log('Membro da equipe criado:', member.name);

  // 3. Criar serviço
  const service = await prisma.service.create({
    data: {
      name: 'Massagem Relaxante',
      description: 'Massagem terapêutica para alívio de tensões.',
      price: 150.00,
      durationMinutes: 60,
      category: 'Corporal',
      clinicId: clinic.id
    }
  });
  console.log('Serviço criado:', service.name);

  // 4. Criar paciente
  const patient = await prisma.patient.create({
    data: {
      name: 'João Silva',
      email: `joao.${Date.now()}@teste.com`,
      phone: '11999999999',
      birthDate: new Date('1990-05-15'),
      clinicId: clinic.id
    }
  });
  console.log('Paciente criado:', patient.name);

  // 5. Criar Agendamento (Para amanhã às 10:00)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const end = new Date(tomorrow.getTime() + 60 * 60000); // +1 hora

  const appointment = await prisma.appointment.create({
    data: {
      startTime: tomorrow,
      endTime: end,
      patientId: patient.id,
      serviceId: service.id,
      professionalId: member.id,
      clinicId: clinic.id,
      status: 'SCHEDULED'
    }
  });
  console.log('Agendamento criado para:', appointment.startTime);

  console.log('Dados de teste inseridos com sucesso!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
