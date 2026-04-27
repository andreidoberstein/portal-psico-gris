import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  // Create User (Gris Rolim)
  const hashedPassword = await bcrypt.hash('secreta', 10);
  const user = await prisma.user.upsert({
    where: { email: 'gris.rolim@clinic.com' },
    update: {},
    create: {
      email: 'gris.rolim@clinic.com', // Fake email just to have an ID
      name: 'Gris Rolim',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  console.log('Created user:', user.name);

  // Create Patients
  const patient1 = await prisma.patient.upsert({
    where: { email: 'amanda.s@example.com' },
    update: {},
    create: {
      name: 'Amanda S.',
      email: 'amanda.s@example.com',
      phone: '11999999999',
      status: 'ACTIVE',
    },
  });
  const patient2 = await prisma.patient.upsert({
    where: { email: 'carlos.maria@example.com' },
    update: {},
    create: {
      name: 'Carlos e Maria',
      email: 'carlos.maria@example.com',
      phone: '11888888888',
      status: 'ACTIVE',
    },
  });
  console.log('Created patients');

  // Create Appointments
  await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      date: new Date(new Date().setHours(14, 0, 0, 0)), // Today at 14:00
      duration: 50,
      type: 'ONLINE',
      status: 'SCHEDULED'
    }
  });
  
  await prisma.appointment.create({
    data: {
      patientId: patient2.id,
      date: new Date(new Date().setHours(15, 0, 0, 0)), // Today at 15:00
      duration: 50,
      type: 'IN-PERSON',
      status: 'SCHEDULED'
    }
  });
  console.log('Created appointments');

  // Create some Dashboard stats data
  await prisma.financialTransaction.create({
    data: {
      description: 'Consultas Mês',
      amount: 12450.00,
      type: 'INCOME',
      date: new Date()
    }
  });
  console.log('Created financial records');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
