const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const afterTomorrow = new Date(tomorrow);
  afterTomorrow.setDate(afterTomorrow.getDate() + 1);

  console.log(`Checking appointments between ${tomorrow.toISOString()} and ${afterTomorrow.toISOString()}`);

  const appointments = await prisma.appointment.findMany({
    where: {
      date: {
        gte: tomorrow,
        lt: afterTomorrow,
      },
    },
    include: {
      patient: true,
    },
  });

  console.log(`Found ${appointments.length} appointments.`);
  appointments.forEach(a => {
    console.log(`- ${a.date.toISOString()}: ${a.patient.name} (${a.status})`);
  });
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
