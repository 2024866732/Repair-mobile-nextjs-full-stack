import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data (optional, for development)
  await prisma.fAQ.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.service.deleteMany({});
  await prisma.statusHistory.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.user.deleteMany({});

  // Create demo users: admin, technician, customer
  const adminPassword = await bcrypt.hash('admin123', 10);
  const techPassword = await bcrypt.hash('tech123', 10);
  const customerPassword = await bcrypt.hash('customer123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@hafjet.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+60123456789',
      address: 'HAFJET HQ, Kuala Lumpur'
    }
  });

  const technician = await prisma.user.create({
    data: {
      name: 'Tech John Doe',
      email: 'tech@hafjet.com',
      password: techPassword,
      role: 'technician',
      phone: '+60198765432',
      address: 'Service Center, Kuala Lumpur'
    }
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Customer Jane',
      email: 'customer@hafjet.com',
      password: customerPassword,
      role: 'customer',
      phone: '+60112233445',
      address: '123 Jalan Example, Kuala Lumpur'
    }
  });

  // Create demo inventory items
  await prisma.inventoryItem.createMany({
    data: [
      { name: 'iPhone 13 Screen', sku: 'IP13-SCR-001', quantity: 15, price: 250 },
      { name: 'Samsung S22 Battery', sku: 'SS22-BAT-002', quantity: 20, price: 180 },
      { name: 'USB-C Charging Port', sku: 'USBC-PORT-003', quantity: 30, price: 45 },
      { name: 'Logic Board Repair Kit', sku: 'LRK-004', quantity: 5, price: 500 },
      { name: 'Adhesive Strips (Pack of 10)', sku: 'ADH-005', quantity: 100, price: 12 }
    ]
  });

  // Create demo FAQs
  await prisma.fAQ.createMany({
    data: [
      {
        question: 'How long does a typical repair take?',
        answer: 'Most common repairs like screen or battery replacement are completed within 1-2 hours. Complex repairs may take 1-2 business days.',
        order: 1
      },
      {
        question: 'Do you offer a warranty on repairs?',
        answer: 'Yes, we provide a 90-day warranty on all parts and labor. If the same issue reoccurs within the warranty period, we will fix it free of charge.',
        order: 2
      },
      {
        question: 'What brands do you repair?',
        answer: 'We repair all major brands including Apple iPhone, Samsung Galaxy, Google Pixel, OnePlus, Xiaomi, OPPO, Vivo, and more.',
        order: 3
      },
      {
        question: 'Do I need to backup my data before repair?',
        answer: 'We recommend backing up your data before any repair. While we take utmost care, we are not responsible for data loss. For an additional fee, we offer data backup services.',
        order: 4
      },
      {
        question: 'Can I check the status of my repair online?',
        answer: 'Absolutely! Use our online status tracker with your booking ID or phone number to see real-time updates on your repair progress.',
        order: 5
      }
    ]
  });

  // Create demo bookings and service records
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  const service1 = await prisma.service.create({
    data: {
      brand: 'Apple',
      model: 'iPhone 13',
      issue: 'Cracked screen and battery draining fast',
      appointment_date: tomorrow,
      timeSlot: '09:00-10:00',
      customerId: customer.id,
      status: 'CONFIRMED',
      deviceIssue: 'Customer reports screen shattered after drop and battery lasts only 2 hours',
      img: 'https://example.com/iphone13-damage.jpg'
    }
  });

  await prisma.statusHistory.createMany({
    data: [
      { serviceId: service1.id, status: 'PENDING', note: 'Booking created via website', changedAt: now },
      { serviceId: service1.id, status: 'CONFIRMED', note: 'Confirmed by admin', changedAt: new Date(now.getTime() + 3600000) }
    ]
  });

  const service2 = await prisma.service.create({
    data: {
      brand: 'Samsung',
      model: 'Galaxy S22',
      issue: 'Not charging, USB-C port loose',
      appointment_date: tomorrow,
      timeSlot: '10:00-11:00',
      customerId: customer.id,
      status: 'IN_PROGRESS',
      technicianId: technician.id,
      deviceIssue: 'USB-C port feels loose, intermittent charging',
      img: 'https://example.com/s22-charging.jpg'
    }
  });

  await prisma.statusHistory.createMany({
    data: [
      { serviceId: service2.id, status: 'PENDING', note: 'Booking created', changedAt: now },
      { serviceId: service2.id, status: 'CONFIRMED', note: 'Confirmed', changedAt: new Date(now.getTime() + 3600000) },
      { serviceId: service2.id, status: 'DIAGNOSING', note: 'Started diagnosis', changedAt: new Date(now.getTime() + 7200000) },
      { serviceId: service2.id, status: 'IN_PROGRESS', note: 'Parts ordered, repair in progress', changedAt: new Date(now.getTime() + 10800000) }
    ]
  });

  // Create demo order (invoice) for completed service
  const service3 = await prisma.service.create({
    data: {
      brand: 'Apple',
      model: 'iPhone 12',
      issue: 'Speaker not working',
      appointment_date: new Date(now.getTime() - 86400000), // yesterday
      timeSlot: '14:00-15:00',
      customerId: customer.id,
      status: 'COMPLETED',
      technicianId: technician.id,
      deviceIssue: 'Bottom speaker distorted at high volumes',
      isFixed: true,
      isReady: true,
      isPaid: true,
      img: 'https://example.com/iphone12-speaker.jpg'
    }
  });

  await prisma.statusHistory.createMany({
    data: [
      { serviceId: service3.id, status: 'PENDING', note: 'Booking created', changedAt: new Date(now.getTime() - 172800000) },
      { serviceId: service3.id, status: 'CONFIRMED', note: 'Confirmed', changedAt: new Date(now.getTime() - 151200000) },
      { serviceId: service3.id, status: 'DIAGNOSING', note: 'Diagnosis complete', changedAt: new Date(now.getTime() - 129600000) },
      { serviceId: service3.id, status: 'IN_PROGRESS', note: 'Replacing speaker', changedAt: new Date(now.getTime() - 108000000) },
      { serviceId: service3.id, status: 'READY_FOR_PICKUP', note: 'Repair complete, ready for pickup', changedAt: new Date(now.getTime() - 86400000) },
      { serviceId: service3.id, status: 'COMPLETED', note: 'Customer picked up device', changedAt: new Date(now.getTime() - 43200000) }
    ]
  });

  await prisma.order.create({
    data: {
      serviceId: service3.id,
      hardware: 80, // labor in RM
      software: 0,
      parts: 'Speaker module',
      technician_bill: 50,
      totalAmount: 150,
      tax: 8,
      invoiceNumber: 'INV-2026-0001',
      isPaid: true
    }
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
