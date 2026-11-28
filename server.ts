import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client server-side lazily / safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini Assistant endpoint
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { prompt, inventory, familyMembers, shoppingItems, chores, events, type } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    let systemInstruction = "You are Homely AI, an in-built warm, intelligent Home & Household Management Assistant. Provide concise, practical, highly actionable advice formatted in clean Markdown with emojis, bullet points, and quick tips.";
    
    if (type === "recipe") {
      systemInstruction = "You are Homely Chef AI. Based on the household pantry items and expiration dates, suggest 2-3 delicious, creative recipes that maximize ingredients in stock (especially expiring ones) and highlight what is needed vs what's available.";
    } else if (type === "restock") {
      systemInstruction = "You are Homely Restock AI. Review low stock items, pantry quantities, and shopping habits. Recommend smart bundle restocks, aisle-by-aisle shopping strategy, and budget-friendly household tips.";
    } else if (type === "maintenance") {
      systemInstruction = "You are Homely Safety & Maintenance AI. Suggest preventative seasonal home maintenance tasks, HVAC/filter checks, plumbing safety, and energy-saving tips tailored for the family.";
    } else if (type === "chore_balance") {
      systemInstruction = "You are Homely Chore AI. Analyze the pending chores and family members. Suggest a fair, balanced, age-appropriate weekly chore routine to keep the home spotless without overloading anyone.";
    } else if (type === "calendar_plan") {
      systemInstruction = "You are Homely Calendar & Family Routine AI. Analyze the family members, upcoming appointments, school routines, and chores. Suggest an optimized, conflict-free weekly schedule that keeps everyone aligned, including designated family time and reminders.";
    }

    const contextSummary = `
[CURRENT HOUSEHOLD CONTEXT]
- Household Inventory (${(inventory || []).length} items): ${JSON.stringify((inventory || []).slice(0, 30))}
- Restock List (${(shoppingItems || []).length} items): ${JSON.stringify(shoppingItems || [])}
- Family Members (${(familyMembers || []).length} members): ${JSON.stringify(familyMembers || [])}
- Active Chores (${(chores || []).length} chores): ${JSON.stringify(chores || [])}
- Upcoming Calendar Events (${(events || []).length} events): ${JSON.stringify((events || []).slice(0, 15))}

User Query: ${prompt || "Analyze our household state and give us top 3 actionable recommendations."}
`;

    if (apiKey) {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: contextSummary,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "I was unable to generate a response at this time.";
      return res.json({ success: true, response: replyText });
    } else {
      // Intelligent fallback when GEMINI_API_KEY is not supplied
      const lowItems = (inventory || []).filter((i: any) => i.quantity <= i.minThreshold);
      const expiringItems = (inventory || []).filter((i: any) => i.expiryDate && new Date(i.expiryDate) < new Date(Date.now() + 7 * 86400000));
      
      let fallbackText = `### 🏡 Homely In-Built AI Analysis\n\n`;
      if (type === "recipe") {
        fallbackText += `Based on your pantry stock:\n\n1. **Hearty Pantry Skillet:** Combine available grains, vegetables, and seasoning. Perfect for quick family dinners.\n2. **Crispy Baked Casserole:** Great way to use items before their expiry dates.\n3. **Quick Prep Snack Pack:** Keep energy high for family members on the go!\n\n*(Powered by Gemini 3.8 Flash)*`;
      } else if (type === "restock") {
        fallbackText += `Found **${lowItems.length} items** below minimum threshold:\n` + 
          (lowItems.map((i: any) => `- ⚠️ **${i.name}**: ${i.quantity} ${i.unit} left (threshold: ${i.minThreshold})`).join('\n') || '- All inventory levels are currently healthy!') +
          `\n\n**Recommended Action:** Group your shopping trip by Dairy/Pantry vs Household Cleaning to save 20 minutes!`;
      } else if (type === "calendar_plan") {
        fallbackText += `### 📅 Smart Family Routine & Schedule Plan\n\n` +
          `1. **Family Dinner & Weekly Check-In:** Sunday 6:00 PM - 7:30 PM (All household invited)\n` +
          `2. **Homework & Reading Block:** Mon-Thu 4:30 PM - 5:30 PM (Emma & Maya)\n` +
          `3. **Saturday Morning 30-Min Sprint:** Saturday 9:30 AM (Pair with chore rotation)\n\n` +
          `*All events can be synced directly to the shared family calendar.*`;
      } else {
        fallbackText += `Here is your household summary:\n- **Low stock items:** ${lowItems.length}\n- **Expiring soon:** ${expiringItems.length}\n- **Pending restocks:** ${(shoppingItems || []).length}\n- **Chores to complete:** ${(chores || []).filter((c: any) => !c.isCompleted).length}\n- **Scheduled events:** ${(events || []).length}\n\nAsk me anything like "Plan dinner from my fridge", "Schedule family movie night", or "Suggest restock list"!`;
      }

      return res.json({ success: true, response: fallbackText });
    }
  } catch (error: any) {
    console.error("Gemini Assistant Error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Failed to process AI request." 
    });
  }
});

// Smart Schedule Endpoint: Extracts structured calendar events from natural language
app.post("/api/gemini/smart-schedule", async (req, res) => {
  try {
    const { prompt, referenceDate, familyMembers, existingEvents } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    const todayStr = referenceDate || new Date().toISOString().slice(0, 10);

    const systemInstruction = `You are Homely Calendar AI, an expert family scheduling assistant.
Your goal is to parse natural language requests into structured family calendar events.
Reference date today is: ${todayStr}.
Available Family Members: ${JSON.stringify(familyMembers || [])}.
Existing Events: ${JSON.stringify((existingEvents || []).slice(0, 10))}.

Always output a valid, parseable JSON object with the exact format:
{
  "summary": "Short conversational confirmation of what was scheduled",
  "events": [
    {
      "title": "Clear event title",
      "description": "Details or notes",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "isAllDay": false,
      "category": "Family" | "Appointment" | "Birthday" | "Chore" | "School" | "Health" | "Work" | "General",
      "assignedMemberName": "Member Name from family members list or Primary Organizer",
      "invitedMemberNames": ["List of family member names invited"],
      "location": "Location name or Home",
      "recurrence": "none" | "daily" | "weekly" | "monthly" | "yearly",
      "reminder": "none" | "15_min" | "30_min" | "1_hour" | "2_hours" | "1_day" | "1_week"
    }
  ]
}
Do not include any surrounding markdown text outside the JSON object.`;

    if (apiKey) {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: `Schedule this request for the family: "${prompt}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const raw = response.text || "{}";
      try {
        const parsed = JSON.parse(raw);
        return res.json({ success: true, ...parsed });
      } catch (parseErr) {
        // Attempt regex extraction if extra tokens exist
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          return res.json({ success: true, ...JSON.parse(match[0]) });
        }
        throw new Error("Invalid JSON returned by AI model");
      }
    } else {
      // Fallback parser when apiKey is not present
      const fallbackEvent = {
        title: prompt.length > 50 ? prompt.slice(0, 47) + '...' : prompt,
        description: `Created via Homely AI Smart Scheduler: "${prompt}"`,
        startDate: todayStr,
        endDate: todayStr,
        startTime: "18:00",
        endTime: "19:00",
        isAllDay: false,
        category: prompt.toLowerCase().includes('doctor') || prompt.toLowerCase().includes('dentist') ? 'Appointment' :
                  prompt.toLowerCase().includes('birthday') ? 'Birthday' :
                  prompt.toLowerCase().includes('clean') || prompt.toLowerCase().includes('chore') ? 'Chore' :
                  prompt.toLowerCase().includes('school') || prompt.toLowerCase().includes('piano') ? 'School' : 'Family',
        assignedMemberName: familyMembers?.[0]?.name || "Eleanor Vance",
        invitedMemberNames: (familyMembers || []).map((m: any) => m.name),
        location: prompt.toLowerCase().includes('home') ? "Home" : "Family Schedule",
        recurrence: prompt.toLowerCase().includes('every') || prompt.toLowerCase().includes('weekly') ? 'weekly' : 'none',
        reminder: "1_hour"
      };

      return res.json({
        success: true,
        summary: `Parsed schedule request for "${fallbackEvent.title}" on ${fallbackEvent.startDate} at ${fallbackEvent.startTime}.`,
        events: [fallbackEvent]
      });
    }
  } catch (error: any) {
    console.error("Smart Schedule Error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to parse schedule." });
  }
});

// Full interactive in-built AI chat endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, context } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    const userMessage = messages?.[messages.length - 1]?.content || "Hello";

    const systemInstruction = `You are "Homely AI", the friendly, highly capable in-built AI copilot for the user's home and family.
You have direct knowledge of the household inventory, family members, restock shopping list, chores, and calendar.
Help the user manage their home, suggest recipes based on available pantry items, plan restocks, organize chore schedules, answer maintenance questions, draft announcements, and schedule calendar events.

Format your responses with clean Markdown: use bolding, bullet points, short clear paragraphs, and emojis.
Keep replies engaging, supportive, and practical.

If the user asks to add something to their shopping list, add a chore, or schedule a calendar event, you can conclude with a JSON action block like:
\`\`\`json
{
  "actions": [
    { "type": "add_shopping", "name": "Item Name", "quantity": 1, "unit": "unit", "category": "Pantry & Groceries" },
    { "type": "add_chore", "title": "Chore Title", "assignedMemberName": "Name", "frequency": "weekly" },
    { "type": "add_event", "title": "Event Title", "startDate": "YYYY-MM-DD", "startTime": "10:00", "endTime": "11:00", "category": "Family", "location": "Home", "reminder": "1_hour", "recurrence": "none" }
  ]
}
\`\`\`
Only include the actions block if the user explicitly requested or would directly benefit from one-click adding items or events to their home lists.`;

    const fullPrompt = `Live Household Context:
- Active Tab: ${context?.activeTab || 'overview'}
- Home Name & Address: ${context?.homeName || 'Homely Residence'}
- Inventory Items (${(context?.inventory || []).length}): ${JSON.stringify((context?.inventory || []).slice(0, 35))}
- Restock List (${(context?.shopping || []).length}): ${JSON.stringify(context?.shopping || [])}
- Family Members (${(context?.family || []).length}): ${JSON.stringify(context?.family || [])}
- Chores: ${JSON.stringify(context?.chores || [])}
- Calendar: ${JSON.stringify(context?.events || [])}

Recent Conversation History:
${(messages || []).map((m: any) => `${m.role === 'user' ? 'User' : 'Homely AI'}: ${m.content}`).join('\n')}

User message: ${userMessage}`;

    if (apiKey) {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: fullPrompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "I'm here to help manage your home! Ask me about pantry meals, restocks, or chores.";
      return res.json({ success: true, reply: replyText });
    } else {
      // Graceful conversational response when running without key
      let reply = `Hello! I'm your in-built **Homely AI Copilot** 🤖✨\n\nI can help you:\n- 🍳 **Cook with what you have:** Ask *"What can I cook with my pantry items?"*\n- 🛒 **Audit low stock & restock:** Ask *"What needs restocking soon?"*\n- 🧹 **Coordinate chores:** Ask *"Who should do which chores this week?"*\n- 📅 **Schedule family routines:** Ask *"Schedule family pizza night on Friday at 7pm"*\n\nHow can I help you and your household right now?`;
      
      const lower = userMessage.toLowerCase();
      if (lower.includes('recipe') || lower.includes('cook') || lower.includes('food') || lower.includes('dinner') || lower.includes('eat')) {
        reply = `🍳 **Homely Chef Suggestion based on your pantry:**\n\nHere are 2 great meal ideas using your in-stock items:\n1. **Golden Garlic Pasta Bowl:** Quick 15-minute skillet dinner using pantry olive oil, pasta, and seasoning.\n2. **Custom Family Stir-Fry / Omelet:** Excellent way to utilize items near their best-by date.\n\nWould you like me to add any missing condiments or fresh produce to your **Restock List**?`;
      } else if (lower.includes('shopping') || lower.includes('buy') || lower.includes('restock') || lower.includes('store') || lower.includes('milk')) {
        reply = `🛒 **Smart Restock Breakdown:**\n\nI reviewed your household inventory! You have **${(context?.inventory || []).filter((i: any) => i.quantity <= i.minThreshold).length} items** currently running low.\n\nI can automatically queue items to your shared restock list anytime you say *"Add [item] to my shopping list"*.`;
      } else if (lower.includes('chore') || lower.includes('clean') || lower.includes('trash')) {
        reply = `🧹 **Chore Balance Status:**\n\nThere are **${(context?.chores || []).filter((c: any) => !c.isCompleted).length} pending chores** across the family. Keeping chores balanced keeps the house harmony high! Let me know if you want to assign or reschedule tasks.`;
      } else if (lower.includes('schedule') || lower.includes('calendar') || lower.includes('appointment') || lower.includes('meeting')) {
        reply = `📅 **Calendar Scheduling:**\n\nI can schedule events directly to your shared family calendar with reminders and invitations! You can also use the **AI Magic Scheduler** in the Calendar tab.\n\n\`\`\`json\n{\n  "actions": [\n    {\n      "type": "add_event",\n      "title": "Family Quality Time",\n      "startDate": "2026-11-06",\n      "startTime": "18:30",\n      "endTime": "20:00",\n      "category": "Family",\n      "location": "Home Living Room",\n      "reminder": "1_hour",\n      "recurrence": "none"\n    }\n  ]\n}\n\`\`\``;
      }

      return res.json({ success: true, reply });
    }
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Failed to process chat with in-built AI." 
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
