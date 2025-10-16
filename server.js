// Simple test server to verify setup
import Fastify from 'fastify';
import path from 'path';

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)
const fastify = Fastify({
  logger: true
});


await fastify.register(import('@fastify/static'), {
  root: path.join(__dirname, 'public'),
  prefix: '/public/',
});

await fastify.register(import('@fastify/view'), {
  engine: {
    ejs: await import('ejs')
  },
  root: path.join(__dirname, 'views'),
  layout: './layouts/main.ejs'
});


// Use the correct formbody plugin
await fastify.register(import('@fastify/formbody'));


// Test route
fastify.get('/', async (request, reply) => {
  return reply.view('./pages/index.ejs', {
    title: 'Stop Chasing Leads. Start Getting Clients.',
    painPoints: [
      {
        painIcon: 'thumbs-down',
        painText: "Manual lead chasing draining your energy?",
        solutionIcon: 'bot',
        solutionText: "Smart automation nurtures leads while you sleep",
      },
      {
        painIcon: 'phone-off',
        painText: "Important calls lost in email chaos?",
        solutionIcon: 'check-circle',
        solutionText: "Every lead captured & organized automatically",
      },
      {
        painIcon: 'clock',
        painText: "Admin work stealing coaching time?",
        solutionIcon: 'trending-up',
        solutionText: "Reclaim 10+ hours weekly for high-value work",
      }
    ],
    testimonials: [
      {
        name: "Abosede",
        niche: "Leadership Coach",
        avatarSrc: "https://randomuser.me/api/portraits/women/11.jpg",
        avatarFallback: "AS",
        quote: "Manual lead tracking was costing me clients. This system automated everything, doubling my booked calls in a month.",
      },
      {
        name: "Marcus Reid",
        niche: "Business Strategy Consultant",
        avatarSrc: "https://randomuser.me/api/portraits/men/12.jpg",
        avatarFallback: "MR",
        quote: "I was drowning in admin instead of consulting. This automation saved me 10+ hours a week.",
      },
      {
        name: "Jasmine Chen",
        niche: "Career Coach",
        avatarSrc: "https://randomuser.me/api/portraits/women/14.jpg",
        avatarFallback: "JC",
        quote: "Now, every lead is nurtured automatically. This simple change led to a 40% increase in client conversions.",
      }
    ],
    faqItems: [
      {
        value: "item-1",
        question: "Is this really free?",
        answer: "Yes! I want to prove the value first. The goal is to build a long-term relationship. You'll only give a testimonial after you see tangible results.",
      },
      {
        value: "item-2",
        question: "What if I'm not tech-savvy?",
        answer: "No problem at all. This service is designed for you. I'll handle 100% of the technical setup and integration for you — it's a completely done-for-you process.",
      },
      {
        value: "item-3",
        question: "How long does setup take?",
        answer: "Most setups are completed in just 1–2 business days. The goal is to get your new automation system live as quickly as possible so you can start booking more calls right away.",
      }
    ],
    features: [
      {
        icon: 'users',
        title: "Lead Capture",
        description: "Automatically capture every inquiry"
      },
      {
        icon: 'calendar',
        title: "Smart Scheduling",
        description: "Seamless calendar integration"
      },
      {
        icon: 'target',
        title: "Follow-Up System",
        description: "Never miss a potential client"
      },
      {
        icon: 'trending-up',
        title: "Performance Tracking",
        description: "Monitor your conversion rates"
      }
    ]
  });
});

fastify.get('/booking', async (request, reply) => {
  return reply.view('./pages/booking.ejs', {
    title: 'Book Your Free Automation Setup'
  });
});

// API Routes
fastify.post('/api/chat', async (request, reply) => {
  try {
    const { message, sessionId } = request.body;

    if (!message) {
      return reply.status(400).send({ error: "Message is required." });
    }

    const webhookUrl = "https://coachblaise.app.n8n.cloud/webhook/ai";

    let response;
    try {
      response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId }),
      });
    } catch (networkError) {
      console.error("Network error contacting n8n webhook:", networkError);
      return reply.status(504).send({
        error: "Could not connect to the AI service. Please check your connection.",
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`n8n webhook failed with status ${response.status}:`, errorText);
      return reply.status(502).send({
        error: "The AI service is currently unavailable.",
        details: `Webhook failed with status: ${response.status}`,
      });
    }

    let data;
    const rawText = await response.text();
    console.log("RAW n8n response:", rawText);

    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch (err) {
      console.warn("n8n did not return valid JSON. Using raw text as fallback.");
      data = rawText;
    }

    let replyText = "Sorry, I couldn't process that. Please try again.";

    if (typeof data === "string") {
      replyText = data;
    } else if (typeof data === "object") {
      replyText =
        data.reply ||
        data.message ||
        data.text ||
        (data.choices && data.choices[0]?.message?.content) ||
        replyText;
    }

    return { reply: replyText };
  } catch (error) {
    console.error("Unexpected Chat API error:", error);
    return reply.status(500).send({ error: "An unexpected error occurred on the server." });
  }
});

fastify.post('/api/book', async (request, reply) => {
  try {
    const { name, email, phone, message, date, time } = request.body;

    if (!name || !email || !date || !time) {
      return reply.status(400).send({ 
        success: false, 
        message: "Missing required fields: name, email, date, and time are required." 
      });
    }

    // Here you would typically:
    // 1. Validate the data
    // 2. Send to your n8n webhook for booking
    // 3. Store in database
    // 4. Send confirmation emails

    const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL || "https://coachblaise.app.n8n.cloud/webhook-test/booking";

    try {
      const webhookResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || '',
          message: message || '',
          date,
          time
        }),
      });

      if (!webhookResponse.ok) {
        throw new Error(`Webhook responded with status: ${webhookResponse.status}`);
      }

      // Simulate successful booking
      console.log('Booking received:', { name, email, date, time });

      return {
        success: true,
        message: "Booking submitted successfully!",
        bookingId: `BK-${Date.now()}`
      };

    } catch (webhookError) {
      console.error('Webhook error:', webhookError);
      // Even if webhook fails, we can still accept the booking
      return {
        success: true,
        message: "Booking received! We'll contact you shortly to confirm.",
        bookingId: `BK-${Date.now()}`
      };
    }

  } catch (error) {
    console.error('Booking error:', error);
    return reply.status(500).send({
      success: false,
      message: "An error occurred while processing your booking. Please try again."
    });
  }
});
// Start server


const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server running on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();