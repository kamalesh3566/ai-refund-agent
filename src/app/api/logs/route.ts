import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // Quick token check to keep script kiddies from dumping logs
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || authHeader !== 'Bearer solis-admin-secret-2026') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const logs = await prisma.agentLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const totalLogs = await prisma.agentLog.count();

    // extract distinct session groups
    const sessionsGroup = await prisma.agentLog.groupBy({
      by: ['sessionId'],
    });
    const uniqueSessions = sessionsGroup.length;

    // get counts for stats metrics
    const totalOrders = await prisma.order.count();
    const completedOrders = await prisma.order.count({ where: { status: 'COMPLETED' } });
    const refundedOrders = await prisma.order.count({ where: { status: 'REFUNDED' } });
    const deniedOrders = await prisma.order.count({ where: { status: 'DENIED' } });

    // TODO: paginating customers might be good when database scales past 100 rows
    const customers = await prisma.customer.findMany({
      include: {
        orders: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({
      logs,
      customers,
      stats: {
        totalLogs,
        uniqueSessions,
        ordersCount: {
          total: totalOrders,
          completed: completedOrders,
          refunded: refundedOrders,
          denied: deniedOrders,
        }
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
  }
}