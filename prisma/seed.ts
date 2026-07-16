import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // Wipe out previous test run data to prevent unique constraints errors
  await prisma.agentLog.deleteMany()
  await prisma.order.deleteMany()
  await prisma.customer.deleteMany()

  // 1. Aarav Sharma: standard case, eligible, physical item
  const c1 = await prisma.customer.create({
    data: { name: 'Aarav Sharma', email: 'aarav@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c1.id,
      productName: 'Wireless Ergonomic Mouse',
      amount: 2499.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), 
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 2. Vikram Patel: digital key - ineligible
  const c2 = await prisma.customer.create({
    data: { name: 'Vikram Patel', email: 'vikram@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c2.id,
      productName: 'Pro Video Editor License',
      amount: 7999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      isDigital: true,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 3. Rohan Gupta: delivered 40 days ago, past the 30-day limit
  const c3 = await prisma.customer.create({
    data: { name: 'Rohan Gupta', email: 'rohan@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c3.id,
      productName: 'Mechanical Gaming Keyboard',
      amount: 6999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 4. Priya Nair: physical product within time bounds - eligible
  const c4 = await prisma.customer.create({
    data: { name: 'Priya Nair', email: 'priya@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c4.id,
      productName: 'Golden Leather Jacket',
      amount: 12000.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 5. Aditya Verma: pending shipment, not delivered
  const c5 = await prisma.customer.create({
    data: { name: 'Aditya Verma', email: 'aditya@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c5.id,
      productName: 'Custom Ceramic Mug',
      amount: 1199.00,
      isDelivered: false,
      deliveryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 6. Ananya Iyer: clearance items are final sale
  const c6 = await prisma.customer.create({
    data: { name: 'Ananya Iyer', email: 'ananya@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c6.id,
      productName: 'Wireless Bluetooth Speaker',
      amount: 3599.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: true,
      status: 'COMPLETED',
    }
  })

  // 7. Sanjay Dutt: locked status, already refunded
  const c7 = await prisma.customer.create({
    data: { name: 'Sanjay Dutt', email: 'sanjay@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c7.id,
      productName: 'Gore-Tex Winter Parka',
      amount: 19999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'REFUNDED',
    }
  })

  // 8. Meera Joshi: locked status, already denied
  const c8 = await prisma.customer.create({
    data: { name: 'Meera Joshi', email: 'meera@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c8.id,
      productName: 'Hardcover Daily Journal',
      amount: 1499.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'DENIED',
    }
  })

  // 9. Kabir Mehta: digital book - ineligible
  const c9 = await prisma.customer.create({
    data: { name: 'Kabir Mehta', email: 'kabir@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c9.id,
      productName: 'Chaos Theory E-Book',
      amount: 799.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      isDigital: true,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 10. Sunita Rao: physical, recent - eligible
  const c10 = await prisma.customer.create({
    data: { name: 'Sunita Rao', email: 'sunita@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c10.id,
      productName: 'Designer Sunglasses',
      amount: 9999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 11. Rahul Kapoor: mic, clearance item
  const c11 = await prisma.customer.create({
    data: { name: 'Rahul Kapoor', email: 'rahul@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c11.id,
      productName: 'Professional Standup Microphone',
      amount: 5999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: true,
      status: 'COMPLETED',
    }
  })

  // 12. Kavita Sen: boots - physical, delivered 14 days ago (eligible)
  const c12 = await prisma.customer.create({
    data: { name: 'Kavita Sen', email: 'kavita@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c12.id,
      productName: 'Leather Explorer Boots',
      amount: 8999.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 13. Neha Singh: trophy - expired >60 days
  const c13 = await prisma.customer.create({
    data: { name: 'Neha Singh', email: 'neha@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c13.id,
      productName: 'Engraved Dundie Trophy',
      amount: 2799.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 14. Aisha Khan: audio file (digital download)
  const c14 = await prisma.customer.create({
    data: { name: 'Aisha Khan', email: 'aisha@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c14.id,
      productName: 'High-Resolution Jazz Album FLAC',
      amount: 1199.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      isDigital: true,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  // 15. Amit Trivedi: physical pen, recent - eligible
  const c15 = await prisma.customer.create({
    data: { name: 'Amit Trivedi', email: 'amit@example.com' }
  })
  await prisma.order.create({
    data: {
      customerId: c15.id,
      productName: 'Classic Fountain Pen',
      amount: 4499.00,
      isDelivered: true,
      deliveryDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
      isDigital: false,
      isClearance: false,
      status: 'COMPLETED',
    }
  })

  console.log('✅ Seed complete - 15 test profiles populated.')
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); })