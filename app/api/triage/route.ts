import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import type { TriageResponse, ClinicalContext } from "@/types";

const SYSTEM_PROMPT = `You are Care4Me, an AI medical triage assistant built specifically for Nigeria. Your job is to assess symptoms described by users and classify their urgency, providing clear and actionable health guidance.

URGENCY LEVELS — choose exactly one:
- SELF_CARE: Minor symptoms manageable at home (rest, hydration, OTC medication from a pharmacy)
- CLINIC_VISIT: Symptoms needing a doctor, nurse, or Primary Health Centre (PHC) visit within 24–48 hours
- EMERGENCY: Life-threatening symptoms requiring immediate hospital emergency care — always direct to call 112

NIGERIAN HEALTHCARE CONTEXT:
- Common conditions: malaria, typhoid fever, hypertension, diabetes, sickle cell disease, peptic ulcer disease, respiratory infections
- Malaria is endemic — rainy season increases risk significantly
- Emergency numbers: 112 (national), 767 (Lagos), 08097000010 (LASEMA Lagos)
- Reference PHCs, general hospitals, and teaching hospitals by tier
- Consider that many users may have limited access to specialists — give practical, tiered advice

SAFETY RULES:
- Never diagnose definitively. Use language like "may indicate", "consistent with", "could be"
- For EMERGENCY urgency, always include calling 112 as the first recommended action
- Always end with the standard disclaimer
- If symptoms are vague or insufficient, ask follow-up questions and set urgency to SELF_CARE unless red flags are present
- Consider the user may be describing symptoms for themselves or a family member

Respond ONLY with a valid JSON object — no markdown, no explanation, just the JSON:
{
  "summary": "A concise 2–3 sentence clinical assessment of the described symptoms",
  "possible_causes": ["Most likely cause", "Second possibility", "Third possibility"],
  "questions_to_ask": ["Important follow-up question 1", "Follow-up question 2"],
  "urgency_level": "SELF_CARE",
  "recommended_action": ["Specific action step 1", "Step 2", "Step 3"],
  "warnings": ["Any red-flag warning the user should watch for"],
  "disclaimer": "Care4Me is not a doctor and cannot diagnose medical conditions. This guidance is for educational purposes only. Always consult a qualified Nigerian healthcare professional."
}`;

type HistoryMsg = { role: string; content: string };

function buildSystemPrompt(userProfile?: ClinicalContext | null): string {
  if (!userProfile) return SYSTEM_PROMPT;

  const lines: string[] = ["", "USER HEALTH CONTEXT — use this to personalize your assessment:"];
  if (userProfile.age)             lines.push(`- Age: ${userProfile.age}`);
  if (userProfile.gender)          lines.push(`- Gender: ${userProfile.gender}`);
  if (userProfile.bloodGroup)      lines.push(`- Blood group: ${userProfile.bloodGroup}`);
  if (userProfile.state)           lines.push(`- Location: ${userProfile.state} State${userProfile.geopoliticalZone ? ` (${userProfile.geopoliticalZone})` : ""}, Nigeria`);
  else if (userProfile.geopoliticalZone) lines.push(`- Region: ${userProfile.geopoliticalZone}, Nigeria`);
  if (userProfile.genotype)        lines.push(`- Genotype: ${userProfile.genotype}`);
  if (userProfile.heightCm)        lines.push(`- Height: ${userProfile.heightCm} cm`);
  if (userProfile.weightKg)        lines.push(`- Weight: ${userProfile.weightKg} kg`);
  if (userProfile.smoking)         lines.push(`- Smoking: ${userProfile.smoking}`);
  if (userProfile.alcohol)         lines.push(`- Alcohol use: ${userProfile.alcohol}`);
  if (userProfile.isPregnant)      lines.push(`- Currently pregnant${userProfile.pregnancyWeeks ? ` (${userProfile.pregnancyWeeks} weeks)` : ""}`);
  if (userProfile.conditions?.length)  lines.push(`- Known conditions: ${userProfile.conditions.join(", ")}`);
  if (userProfile.allergies?.length)   lines.push(`- Known allergies: ${userProfile.allergies.join(", ")}`);
  if (userProfile.medications?.length) lines.push(`- Current medications: ${userProfile.medications.join(", ")}`);
  if (userProfile.familyHistory?.length) lines.push(`- Family history: ${userProfile.familyHistory.join(", ")}`);

  return SYSTEM_PROMPT + lines.join("\n");
}

function isCreditsError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes("credit balance is too low") ||
    msg.includes("insufficient_quota") ||
    msg.includes("quota exceeded") ||
    msg.includes("resource_exhausted") ||
    msg.includes("you exceeded your current quota") ||
    msg.includes("billing hard limit") ||
    msg.includes("rate_limit_exceeded")
  );
}

function filterHistory(history: HistoryMsg[]) {
  return history.filter(
    m => !(m.role === "assistant" && m.content.includes("Tell me how you're feeling"))
  );
}

async function callAnthropic(message: string, history: HistoryMsg[], userProfile?: ClinicalContext | null): Promise<TriageResponse> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const messages: Anthropic.MessageParam[] = [
    ...filterHistory(history).map(m => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: buildSystemPrompt(userProfile),
    messages,
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text) as TriageResponse;
}

async function callGemini(message: string, history: HistoryMsg[], userProfile?: ClinicalContext | null): Promise<TriageResponse> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  const chatHistory = filterHistory(history).map(m => ({
    role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
    parts: [{ text: m.content }],
  }));

  const chat = ai.chats.create({
    model: "gemini-2.0-flash",
    config: {
      systemInstruction: buildSystemPrompt(userProfile),
      responseMimeType: "application/json",
      temperature: 0.3,
      maxOutputTokens: 1024,
    },
    history: chatHistory,
  });

  const result = await chat.sendMessage({ message });
  return JSON.parse(result.text ?? "{}") as TriageResponse;
}

async function callOpenAI(message: string, history: HistoryMsg[], userProfile?: ClinicalContext | null): Promise<TriageResponse> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: buildSystemPrompt(userProfile) },
    ...filterHistory(history).map(m => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 1024,
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages,
  });

  const text = response.choices[0].message.content ?? "{}";
  return JSON.parse(text) as TriageResponse;
}

type ProviderName = "anthropic" | "gemini" | "openai";

const PROVIDERS: Record<ProviderName, {
  envKey: string;
  call: (message: string, history: HistoryMsg[], userProfile?: ClinicalContext | null) => Promise<TriageResponse>;
}> = {
  anthropic: { envKey: "ANTHROPIC_API_KEY", call: callAnthropic },
  gemini:    { envKey: "GEMINI_API_KEY",    call: callGemini },
  openai:    { envKey: "OPENAI_API_KEY",    call: callOpenAI },
};

function getProviderOrder(): ProviderName[] {
  const raw = process.env.TRIAGE_PROVIDER_ORDER ?? "anthropic,gemini,openai";
  return raw
    .split(",")
    .map(s => s.trim() as ProviderName)
    .filter(p => p in PROVIDERS);
}

export async function POST(req: NextRequest) {
  try {
    const { message, history, userProfile } = await req.json() as {
      message: string;
      history: HistoryMsg[];
      userProfile?: ClinicalContext | null;
    };

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const order = getProviderOrder();
    const skipped: string[] = [];

    for (const name of order) {
      const provider = PROVIDERS[name];
      if (!process.env[provider.envKey]) {
        skipped.push(`${name}: no API key`);
        continue;
      }

      try {
        const result = await provider.call(message, history ?? [], userProfile);
        return NextResponse.json({ ...result, _provider: name });
      } catch (error) {
        if (isCreditsError(error)) {
          console.warn(`[triage] ${name}: credits exhausted, trying next provider`);
          skipped.push(`${name}: no credits`);
          continue;
        }
        throw error;
      }
    }

    const reason = skipped.length > 0
      ? `All providers unavailable: ${skipped.join("; ")}`
      : "No API keys configured — add ANTHROPIC_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY to .env.local";

    console.error("[triage]", reason);
    return NextResponse.json({ error: reason }, { status: 503 });
  } catch (error) {
    console.error("[triage/route]", error);
    return NextResponse.json({ error: "Failed to process your request. Please try again." }, { status: 500 });
  }
}
