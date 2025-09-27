import OpenAI from "openai";
import type { InventoryItem, InventoryTransaction } from "@shared/schema";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export async function generateInventoryPrediction(
  item: InventoryItem, 
  transactions: InventoryTransaction[]
): Promise<{
  analysis: any;
  confidence: number;
}> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an AI inventory management expert. Analyze inventory patterns and provide predictions. Respond with JSON in this format: { 'prediction': string, 'recommendedReorderQuantity': number, 'estimatedDaysUntilStockout': number, 'confidence': number, 'reasoning': string }"
        },
        {
          role: "user",
          content: `Analyze this inventory item and recent transactions:

Item: ${item.name}
Current Stock: ${item.currentStock}
Min Threshold: ${item.minThreshold}
Max Threshold: ${item.maxThreshold}
Unit Price: $${item.unitPrice}

Recent Transactions (last 10):
${transactions.slice(0, 10).map(t => 
  `- ${t.type}: ${t.quantity} units on ${t.createdAt ? new Date(t.createdAt).toDateString() : 'Unknown date'} (${t.reason || 'No reason'})`
).join('\n')}

Provide a prediction about future stock needs, reorder recommendations, and usage patterns.`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      analysis: result,
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
  } catch (error) {
    console.error("Error generating inventory prediction:", error);
    throw new Error("Failed to generate AI prediction: " + (error instanceof Error ? error.message : String(error)));
  }
}

export async function generateDailyReport(
  stats: any,
  transactions: InventoryTransaction[],
  lowStockItems: InventoryItem[]
): Promise<any> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an AI report generator for educational inventory management. Create comprehensive daily reports. Respond with JSON in this format: { 'summary': string, 'keyMetrics': object, 'insights': array, 'recommendations': array, 'alerts': array }"
        },
        {
          role: "user",
          content: `Generate a daily inventory report for an educational institution:

Current Statistics:
- Total Items: ${stats.totalItems}
- Low Stock Items: ${stats.lowStockItems}
- Total Value: $${stats.totalValue}
- Categories: ${stats.categoriesCount}

Recent Transactions (today):
${transactions.slice(0, 20).map(t => 
  `- ${t.type}: ${t.quantity} units (${t.reason || 'No reason'})`
).join('\n')}

Low Stock Items:
${lowStockItems.slice(0, 10).map(item => 
  `- ${item.name}: ${item.currentStock}/${item.minThreshold} units`
).join('\n')}

Provide insights on usage patterns, potential issues, and recommendations for educational supply management.`
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  } catch (error) {
    console.error("Error generating daily report:", error);
    throw new Error("Failed to generate daily report: " + (error instanceof Error ? error.message : String(error)));
  }
}

export async function generateUsageInsight(
  items: InventoryItem[],
  transactions: InventoryTransaction[]
): Promise<{
  insight: string;
  type: 'trend' | 'prediction' | 'optimization';
  confidence: number;
}> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an AI analytics expert for educational inventory. Analyze patterns and provide actionable insights. Respond with JSON in this format: { 'insight': string, 'type': 'trend'|'prediction'|'optimization', 'confidence': number }"
        },
        {
          role: "user",
          content: `Analyze inventory usage patterns for educational supplies:

Total Items: ${items.length}
Recent Activity: ${transactions.length} transactions

Most Active Items:
${items.slice(0, 5).map(item => 
  `- ${item.name}: ${item.currentStock} units available`
).join('\n')}

Recent Transaction Pattern:
${transactions.slice(0, 15).map(t => 
  `- ${t.type}: ${t.quantity} units`
).join('\n')}

Provide one key insight about usage patterns, trends, or optimization opportunities for educational inventory management.`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      insight: result.insight || "No insights available",
      type: result.type || 'trend',
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5))
    };
  } catch (error) {
    console.error("Error generating usage insight:", error);
    return {
      insight: "Unable to generate insights at this time",
      type: 'trend',
      confidence: 0
    };
  }
}
