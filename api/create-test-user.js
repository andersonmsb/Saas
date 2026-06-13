const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@esthify.com';
  const password = 'password123';
  
  let user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 6);
    user = await prisma.user.create({
      data: {
        name: 'Administrador (Teste)',
        email,
        passwordHash,
      },
    });
    console.log('Usuário criado com sucesso!');
  } else {
    console.log('Usuário já existe!');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
