import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const clinics = await prisma.clinic.findMany()
  console.log('Clinics:', JSON.stringify(clinics, null, 2))

  for (const clinic of clinics) {
    const today = new Date()
    const startOfToday = new Date(today.setHours(0, 0, 0, 0))
    const endOfToday = new Date(today.setHours(23, 59, 59, 999))

    const appointments = await prisma.appointment.findMany({
      where: {
        clinicId: clinic.id,
        startTime: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
      include: {
        patient: true,
        professional: true,
        service: true,
      }
    })

    console.log(`Appointments for clinic ${clinic.name} (${clinic.id}) today:`, JSON.stringify(appointments, null, 2))
  }
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
