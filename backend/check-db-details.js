const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- INVESTIGANDO AGENDAMENTOS ---');
  
  const allAppointments = await prisma.appointment.findMany({
    where: { status: 'SCHEDULED' },
    include: { patient: true }
  });

  console.log(`Encontrados ${allAppointments.length} agendamentos SCHEDULED.`);
  
  allAppointments.forEach(a => {
    console.log(`ID: ${a.id}`);
    console.log(`Paciente: ${a.patient.name}`);
    console.log(`Telefone no Banco: "${a.patient.phone}"`);
    console.log(`Data (ISO): ${a.date.toISOString()}`);
    console.log(`Data (Local): ${a.date.toString()}`);
    console.log('-------------------------');
  });

  const now = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0,0,0,0);
  const nextDay = new Date(tomorrow);
  nextDay.setDate(nextDay.getDate() + 1);

  console.log(`Filtro tomorrow: ${tomorrow.toISOString()}`);
  console.log(`Filtro nextDay: ${nextDay.toISOString()}`);
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
