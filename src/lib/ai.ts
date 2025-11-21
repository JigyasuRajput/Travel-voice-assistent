"use server";

import { getGroqClient } from "./groq";
import { WeatherSummary } from "./weather";
import { SupportedLanguage } from "./i18n";

export interface TravelIntent {
  destination: string;
  days: number;
}

export interface ItinerarySuggestion {
  mainClothing: string;
  accessories: string;
  tips: string;
}

export async function parseTravelIntent(userQuery: string, language: SupportedLanguage): Promise<TravelIntent> {
  const client = getGroqClient();
  
  const systemPrompt = language === "ja" 
    ? `あなたは旅行アシスタントです。ユーザーのクエリから目的地と日数を抽出してください。
       JSONオブジェクトのみを返してください。キー："destination"（文字列）と"days"（数値）。
       目的地は都市名のみを返してください（ランドマークや建物名ではなく）。
       例：「富士山」→「Fujiyoshida」、「大阪城」→「Osaka」、「金閣寺」→「Kyoto」
       日数が指定されていない場合はデフォルト3日。
       例："東京に5日間行きたい" -> {"destination": "Tokyo", "days": 5}
       例："富士登山の服装" -> {"destination": "Fujiyoshida", "days": 3}`
    : `You are a travel assistant. Extract the destination and number of days from the user's query. 
       Return ONLY a JSON object with keys "destination" (string) and "days" (number). 
       For destination, extract the CITY NAME only (not landmarks or buildings).
       Examples: "Mount Fuji" → "Fujiyoshida", "Osaka Castle" → "Osaka", "Kinkaku-ji Temple" → "Kyoto"
       If days are not specified, default to 3.
       Example: "I want to go to Tokyo for 5 days" -> {"destination": "Tokyo", "days": 5}
       Example: "What should I wear for climbing Mount Fuji?" -> {"destination": "Fujiyoshida", "days": 3}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userQuery }
  ];

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: messages as any,
    response_format: { type: "json_object" },
    temperature: 0.1,
  });

  const text = response.choices[0]?.message?.content;
  if (!text) throw new Error("Failed to parse intent");

  try {
    return JSON.parse(text) as TravelIntent;
  } catch (e) {
    throw new Error("Invalid JSON response from AI");
  }
}

export async function generateItinerary(
  destination: string,
  weather: WeatherSummary,
  language: SupportedLanguage
): Promise<ItinerarySuggestion> {
  const client = getGroqClient();

  const weatherSummary = `
    Location: ${weather.locationLabel}
    Current Temp: ${weather.current.temperature}°C
    Condition: ${weather.current.description}
    Forecast: ${weather.forecast.map(d => `${d.date}: ${d.maxTemp}°/${d.minTemp}°C, ${d.description}`).join("; ")}
  `;

  const systemPrompt = language === "ja"
    ? `あなたはプロの旅行スタイリストおよびプランナーです。
       目的地と天気予報に基づいて、構造化されたアドバイスを提供してください。
       以下のキーを持つJSONオブジェクトのみを返してください：
       - "mainClothing": 天気と文化に適した具体的な服装アイテム。
       - "accessories": 必須アクセサリー（傘、帽子、特定の靴など）。
       - "tips": 実用的な旅行のヒント、文化的注意事項、健康アドバイス（必要に応じて煙や汚染用のマスク、または水分補給など）。
       
       トーンは臨床的、プロフェッショナル、簡潔に。リストアイテムは自然に小文字で記載してください。`
    : `You are a professional travel stylist and planner.
       Based on the destination and weather forecast, provide structured advice.
       Return ONLY a JSON object with exactly these keys:
       - "mainClothing": Specific clothing items suitable for the weather and culture.
       - "accessories": Essential accessories (umbrella, hat, specific shoes, etc.).
       - "tips": Practical travel tips, cultural notes, or health advice (e.g. masks for smoke/pollution if applicable, or hydration).
       
       Keep the tone clinical, professional, and concise. Use lowercase for list items naturally.`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Destination: ${destination}\nWeather Data: ${weatherSummary}` }
  ];

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: messages as any,
    response_format: { type: "json_object" },
    temperature: 0.5,
  });

  const text = response.choices[0]?.message?.content;
  if (!text) throw new Error("Failed to generate itinerary");

  try {
    return JSON.parse(text) as ItinerarySuggestion;
  } catch (e) {
    throw new Error("Invalid JSON response for itinerary");
  }
}

// Transcribe audio using Groq Whisper API
export async function transcribeAudio(audioBlob: Blob, language: SupportedLanguage): Promise<string> {
  const client = getGroqClient();

  // Convert Blob to File (Groq SDK expects File object)
  const audioFile = new File([audioBlob], "audio.webm", { type: audioBlob.type });

  const transcription = await client.audio.transcriptions.create({
    file: audioFile,
    model: "whisper-large-v3-turbo",
    language: language === "ja" ? "ja" : "en",
    response_format: "json",
    temperature: 0.0,
  });

  return transcription.text || "";
}
