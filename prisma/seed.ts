import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eventease.com' },
    update: {},
    create: {
      email: 'admin@eventease.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
    },
  });

  // Create staff user
  const staff = await prisma.user.upsert({
    where: { email: 'staff@eventease.com' },
    update: {},
    create: {
      email: 'staff@eventease.com',
      name: 'Staff User',
      role: UserRole.STAFF,
    },
  });

  // Create event owner user
  const owner = await prisma.user.upsert({
    where: { email: 'owner@eventease.com' },
    update: {},
    create: {
      email: 'owner@eventease.com',
      name: 'Event Owner',
      role: UserRole.EVENT_OWNER,
    },
  });

  // Create sample events
  const techEvent = await prisma.event.upsert({
    where: { slug: 'tech-conference-2024' },
    update: {},
    create: {
      title: 'Tech Conference 2024',
      description: 'Annual technology conference featuring the latest innovations and trends.',
      startDateTime: new Date('2024-06-15T09:00:00Z'),
      endDateTime: new Date('2024-06-17T17:00:00Z'),
      location: 'Convention Center, New York',
      capacity: 500,
      isPublic: true,
      slug: 'tech-conference-2024',
      creatorId: owner.id,
    },
  });

  const workshopEvent = await prisma.event.upsert({
    where: { slug: 'web-development-workshop' },
    update: {},
    create: {
      title: 'Web Development Workshop',
      description: 'Hands-on workshop covering modern web development techniques.',
      startDateTime: new Date('2024-07-10T10:00:00Z'),
      endDateTime: new Date('2024-07-10T16:00:00Z'),
      location: 'Tech Hub, San Francisco',
      capacity: 50,
      isPublic: true,
      slug: 'web-development-workshop',
      creatorId: owner.id,
    },
  });

  const networkingEvent = await prisma.event.upsert({
    where: { slug: 'networking-mixer' },
    update: {},
    create: {
      title: 'Networking Mixer',
      description: 'Evening networking event for professionals in the tech industry.',
      startDateTime: new Date('2024-05-20T18:00:00Z'),
      endDateTime: new Date('2024-05-20T21:00:00Z'),
      location: 'Downtown Lounge, Chicago',
      capacity: 100,
      isPublic: true,
      slug: 'networking-mixer',
      creatorId: owner.id,
    },
  });

  // Create sample RSVPs
  await prisma.rSVP.createMany({
    skipDuplicates: true,
    data: [
      {
        eventId: techEvent.id,
        status: 'CONFIRMED',
        attendeeData: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '555-123-4567',
        },
      },
      {
        eventId: techEvent.id,
        status: 'CONFIRMED',
        attendeeData: {
          name: 'Jane Smith',
          email: 'jane@example.com',
          phone: '555-987-6543',
        },
      },
      {
        eventId: workshopEvent.id,
        status: 'CONFIRMED',
        attendeeData: {
          name: 'Bob Johnson',
          email: 'bob@example.com',
          phone: '555-456-7890',
        },
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
