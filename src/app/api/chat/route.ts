import { createOpenAI, openai } from '@ai-sdk/openai';
import { createGoogle } from '@ai-sdk/google';
import { streamText, tool, zodSchema, isStepCount, convertToModelMessages } from 'ai';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch (err) {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const { messages, sessionId = "demo-session" } = body;

  const modelMessages = await convertToModelMessages(messages);

  // sanitize env vars because windows sometimes quotes things weirdly
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim().replace(/^["']|["']$/g, '');

  let model;
  if (geminiKey) {
    const customGoogle = createGoogle({ apiKey: geminiKey });
    model = customGoogle('gemini-3.1-flash-lite');
  } else if (openaiKey && !openaiKey.startsWith('sk-or-')) {
    const customOpenAI = createOpenAI({ apiKey: openaiKey });
    model = customOpenAI('gpt-4o-mini');
  } else if (openaiKey && openaiKey.startsWith('sk-or-')) {
    // fallback to openrouter free tier if local keys aren't set
    const openrouter = createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: openaiKey,
    });
    model = openrouter('google/gemma-4-31b-it:free');
  } else {
    throw new Error("No API Key configured. Please add GEMINI_API_KEY or OPENAI_API_KEY to your .env file.");
  }

  // IST timezone formatting - keep in sync with local Indian user expectations
  const formatter = new Intl.DateTimeFormat('en-CA', { 
    timeZone: 'Asia/Kolkata', 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  });
  const currentDateIST = formatter.format(new Date()); // "YYYY-MM-DD"

  const result = streamText({
    model,
    messages: modelMessages,
    system: `You are Solis, a strict, professional AI Customer Support Agent. Your job is to handle refunds.
    Current Date (IST): ${currentDateIST}
    
    Policy:
    1. Refunds only allowed within 30 days of delivery.
    2. Digital products are STRICTLY non-refundable.
    3. Clearance items (isClearance: true) are STRICTLY non-refundable.
    4. If status is REFUNDED or DENIED, do not change it.
    
    Workflow:
    1. Ask for email if missing.
    2. Once the customer provides their email, ALWAYS call getCustomerOrders immediately to lookup their orders. Do not ask for Order IDs or tell the user you need an Order ID before you have retrieved their list of orders.
    3. After listing the orders, ask the customer which specific order they want a refund for.
    4. Once you have the Order ID, use getOrderDetails to verify eligibility.
    5. Use processRefundDecision to APPROVE or DENY.
    6. Explain the decision clearly.`,
    tools: {
      getCustomerOrders: tool({
        description: 'Get a list of orders using an email address.',
        inputSchema: zodSchema(z.object({ email: z.string().email() })),
        execute: async ({ email }) => {
          const customer = await prisma.customer.findUnique({
            where: { email },
            include: { orders: { select: { id: true, productName: true, status: true } } }
          });
          await prisma.agentLog.create({
            data: { sessionId, action: 'getCustomerOrders', details: `Searched email: ${email}` }
          });
          if (!customer) return { success: false, message: 'Customer not found.' };
          return { customerName: customer.name, orders: customer.orders };
        },
      }),

      getOrderDetails: tool({
        description: 'Get detailed info about a specific order ID.',
        inputSchema: zodSchema(z.object({ orderId: z.string() })),
        execute: async ({ orderId }) => {
          const order = await prisma.order.findUnique({ where: { id: orderId } });
          await prisma.agentLog.create({
            data: { sessionId, action: 'getOrderDetails', details: `Fetched order: ${orderId}` }
          });
          if (!order) return { success: false, message: 'Order not found.' };
          return {
            order: {
              ...order,
              deliveryDate: order.deliveryDate.toISOString(),
              createdAt: order.createdAt.toISOString(),
            }
          };
        },
      }),

      processRefundDecision: tool({
        description: 'Process final refund decision and update database.',
        inputSchema: zodSchema(z.object({
          orderId: z.string(),
          decision: z.enum(['APPROVE', 'DENY']),
          reason: z.string(),
        })),
        execute: async ({ orderId, decision, reason }) => {
          const order = await prisma.order.findUnique({ where: { id: orderId } });
          if (!order) return { success: false, message: 'Order not found.' };

          const newStatus = decision === 'APPROVE' ? 'REFUNDED' : 'DENIED';
          await prisma.order.update({ where: { id: orderId }, data: { status: newStatus } });
          await prisma.agentLog.create({
            data: { sessionId, action: 'processRefundDecision', details: `Decision: ${decision}. Reason: ${reason}` }
          });

          return { success: true, newStatus, reason };
        },
      }),
    },
    stopWhen: isStepCount(5),
  });

  return result.toUIMessageStreamResponse();
}