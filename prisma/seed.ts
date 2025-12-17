import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';

const prisma = new PrismaClient();

// Helper to generate 6-digit PIN
function generatePin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}



async function main() {
  console.log('🌱 Starting seed...');

  // Create Estate
  const estate = await prisma.estate.create({
    data: {
      name: 'Lagos Estate',
      timezone: 'Africa/Lagos',
      dataRetentionDays: 60,
    },
  });
  console.log('✅ Created estate:', estate.name);

  // Create Homes (H01-H12)
  const homes = await Promise.all(
    Array.from({ length: 12 }, (_, i) => {
      const houseNo = `H${String(i + 1).padStart(2, '0')}`;
      return prisma.home.create({
        data: {
          estateId: estate.id,
          houseNo,
          status: 'active',
        },
      });
    })
  );
  console.log('✅ Created 12 homes');

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      role: 'admin',
      estateId: estate.id,
      name: 'Toyosi Admin',
      email: 'admin@lagosestate.com',
      phone: '+2348012345678',
      isActive: true,
    },
  });
  console.log('✅ Created admin user');

  // Create Guards
  const guards = await Promise.all([
    prisma.user.create({
      data: {
        role: 'guard',
        estateId: estate.id,
        name: 'Emeka Okafor',
        email: 'emeka.guard@lagosestate.com',
        phone: '+2348023456789',
        isActive: true,
      },
    }),
    prisma.user.create({
      data: {
        role: 'guard',
        estateId: estate.id,
        name: 'Chidi Nwosu',
        email: 'chidi.guard@lagosestate.com',
        phone: '+2348034567890',
        isActive: true,
      },
    }),
    prisma.user.create({
      data: {
        role: 'guard',
        estateId: estate.id,
        name: 'Bola Adeyemi',
        email: 'bola.guard@lagosestate.com',
        phone: '+2348045678901',
        isActive: true,
      },
    }),
  ]);
  console.log('✅ Created 3 guards');

  // Create Residents (10 residents mapped to first 10 homes)
  const residentNames = [
    'Adebayo Williams',
    'Chioma Okonkwo',
    'Funke Ajayi',
    'Tunde Bakare',
    'Ngozi Eze',
    'Kunle Adeyemi',
    'Amaka Nnamdi',
    'Segun Oladipo',
    'Yetunde Balogun',
    'Oluwaseun Adeleke',
  ];

  const residents = await Promise.all(
    residentNames.map((name, i) =>
      prisma.user.create({
        data: {
          role: 'resident',
          estateId: estate.id,
          homeId: homes[i].id,
          name,
          email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
          phone: `+23480${String(i + 10).padStart(8, '0')}`,
          isActive: true,
        },
      })
    )
  );
  console.log('✅ Created 10 residents');

  // Create Vehicles (10 plates spread across homes)
  const vehiclePlates = [
    'LAG-123-AB',
    'ABJ-456-CD',
    'LAG-789-EF',
    'PH-012-GH',
    'LAG-345-IJ',
    'KAN-678-KL',
    'LAG-901-MN',
    'OYO-234-OP',
    'LAG-567-QR',
    'EDO-890-ST',
  ];

  const vehicles = await Promise.all(
    vehiclePlates.map((plate, i) =>
      prisma.vehicle.create({
        data: {
          homeId: homes[i].id,
          plate,
          label: `${residentNames[i]}'s Car`,
          enabled: true,
        },
      })
    )
  );
  console.log('✅ Created 10 vehicles');

  // Create Passes (15 with mix of active/expired/revoked)
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(now);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const passesData = [
    // Active passes
    {
      homeId: homes[0].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      payload: { name: 'John Visitor', phone: '+2348011111111', purpose: 'Business meeting' },
    },
    {
      homeId: homes[1].id,
      type: 'visitor',
      validFrom: now,
      validTo: nextWeek,
      status: 'active',
      payload: { name: 'Sarah Guest', phone: '+2348022222222', purpose: 'Family visit' },
    },
    {
      homeId: homes[2].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      maxUses: 3,
      payload: { name: 'Mike Contractor', phone: '+2348033333333', purpose: 'Repairs' },
    },
    {
      homeId: homes[3].id,
      type: 'vehicle',
      validFrom: now,
      validTo: nextWeek,
      status: 'active',
      payload: { plate: 'VIS-111-AA', name: 'Visitor Vehicle', purpose: 'Guest parking' },
    },
    {
      homeId: homes[4].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      payload: { name: 'Grace Plumber', phone: '+2348044444444', purpose: 'Plumbing work' },
    },
    // Expired passes
    {
      homeId: homes[5].id,
      type: 'visitor',
      validFrom: lastWeek,
      validTo: yesterday,
      status: 'expired',
      payload: { name: 'Old Visitor', phone: '+2348055555555', purpose: 'Past event' },
    },
    {
      homeId: homes[6].id,
      type: 'visitor',
      validFrom: lastWeek,
      validTo: yesterday,
      status: 'expired',
      payload: { name: 'Expired Guest', phone: '+2348066666666', purpose: 'Consultation' },
    },
    // Revoked passes
    {
      homeId: homes[7].id,
      type: 'visitor',
      validFrom: now,
      validTo: nextWeek,
      status: 'revoked',
      payload: { name: 'Cancelled Visitor', phone: '+2348077777777', purpose: 'Cancelled appointment' },
    },
    // More active passes
    {
      homeId: homes[8].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      payload: { name: 'Doctor Visit', phone: '+2348088888888', purpose: 'Medical consultation' },
    },
    {
      homeId: homes[9].id,
      type: 'visitor',
      validFrom: now,
      validTo: nextWeek,
      status: 'active',
      maxUses: 5,
      payload: { name: 'Delivery Person', phone: '+2348099999999', purpose: 'Package delivery' },
    },
    {
      homeId: homes[0].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      payload: { name: 'Electrician', phone: '+2348010101010', purpose: 'Electrical repairs' },
    },
    {
      homeId: homes[1].id,
      type: 'vehicle',
      validFrom: now,
      validTo: nextWeek,
      status: 'active',
      payload: { plate: 'VIS-222-BB', name: 'Guest Car', purpose: 'Visitor parking' },
    },
    {
      homeId: homes[2].id,
      type: 'visitor',
      validFrom: now,
      validTo: tomorrow,
      status: 'active',
      payload: { name: 'Gardener', phone: '+2348020202020', purpose: 'Lawn maintenance' },
    },
    {
      homeId: homes[3].id,
      type: 'visitor',
      validFrom: lastWeek,
      validTo: yesterday,
      status: 'expired',
      payload: { name: 'Past Contractor', phone: '+2348030303030', purpose: 'Completed work' },
    },
    {
      homeId: homes[4].id,
      type: 'visitor',
      validFrom: now,
      validTo: nextWeek,
      status: 'active',
      payload: { name: 'Tutor', phone: '+2348040404040', purpose: 'Teaching session' },
    },
  ];

  const passes = await Promise.all(
    passesData.map((passData) =>
      prisma.pass.create({
        data: {
          estateId: estate.id,
          homeId: passData.homeId,
          type: passData.type,
          code: nanoid(16),
          pin6: generatePin(),
          validFrom: passData.validFrom,
          validTo: passData.validTo,
          maxUses: passData.maxUses || 1,
          usedCount: 0,
          status: passData.status,
          payloadJson: JSON.stringify(passData.payload),
        },
      })
    )
  );
  console.log('✅ Created 15 passes');

  // Create Events (last 14 days with realistic timestamps)
  const eventTypes = ['entry', 'exit', 'deny'];
  const sources = ['scan', 'manual', 'plate'];
  const events = [];

  for (let day = 14; day >= 0; day--) {
    const eventDate = new Date(now);
    eventDate.setDate(eventDate.getDate() - day);

    // Generate 5-15 events per day
    const eventsPerDay = Math.floor(Math.random() * 10) + 5;

    for (let i = 0; i < eventsPerDay; i++) {
      const eventTime = new Date(eventDate);
      eventTime.setHours(Math.floor(Math.random() * 24));
      eventTime.setMinutes(Math.floor(Math.random() * 60));

      const homeIndex = Math.floor(Math.random() * 10);
      const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const guardIndex = Math.floor(Math.random() * guards.length);

      // Randomly use pass or plate
      const usePass = Math.random() > 0.5;
      const passIndex = Math.floor(Math.random() * passes.length);

      events.push({
        estateId: estate.id,
        gateName: 'Main Gate',
        eventType,
        subjectType: usePass ? 'pass' : 'plate',
        subjectId: usePass ? passes[passIndex].id : null,
        plateText: usePass ? null : vehiclePlates[homeIndex],
        guardUserId: guards[guardIndex].id,
        homeId: homes[homeIndex].id,
        occurredAt: eventTime,
        source,
      });
    }
  }

  await prisma.event.createMany({ data: events });
  console.log(`✅ Created ${events.length} events over last 14 days`);

  // Create Incidents (5 random with mixed severity)
  const severities = ['low', 'med', 'high'];
  const incidentNotes = [
    'Visitor attempted entry with expired pass',
    'Unregistered vehicle tried to enter',
    'Suspicious behavior at gate',
    'Visitor refused to show ID',
    'Vehicle plate mismatch with pass',
  ];

  await Promise.all(
    incidentNotes.map((note, i) =>
      prisma.incident.create({
        data: {
          estateId: estate.id,
          eventId: events.length > i ? undefined : undefined, // Link to some events
          severity: severities[i % 3],
          note,
          createdByUserId: guards[i % guards.length].id,
        },
      })
    )
  );
  console.log('✅ Created 5 incidents');

  // Create some audit logs
  const auditActions = [
    { action: 'CREATE_PASS', targetType: 'pass', targetId: passes[0].id },
    { action: 'REVOKE_PASS', targetType: 'pass', targetId: passes[7].id },
    { action: 'CREATE_RESIDENT', targetType: 'user', targetId: residents[0].id },
    { action: 'UPDATE_VEHICLE', targetType: 'vehicle', targetId: vehicles[0].id },
    { action: 'EXPORT_REPORT', targetType: 'report', targetId: 'report-001' },
  ];

  await Promise.all(
    auditActions.map((audit) =>
      prisma.auditLog.create({
        data: {
          estateId: estate.id,
          actorUserId: admin.id,
          action: audit.action,
          targetType: audit.targetType,
          targetId: audit.targetId,
          metaJson: JSON.stringify({ timestamp: new Date().toISOString() }),
        },
      })
    )
  );
  console.log('✅ Created audit logs');

  console.log('🎉 Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   Estate: ${estate.name}`);
  console.log(`   Homes: 12 (H01-H12)`);
  console.log(`   Users: 1 admin, 3 guards, 10 residents`);
  console.log(`   Vehicles: 10`);
  console.log(`   Passes: 15 (active/expired/revoked)`);
  console.log(`   Events: ${events.length}`);
  console.log(`   Incidents: 5`);
  console.log('\n🔐 Login credentials:');
  console.log(`   Admin: admin@lagosestate.com`);
  console.log(`   Guard: emeka.guard@lagosestate.com`);
  console.log(`   Resident: adebayo.williams@example.com`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
