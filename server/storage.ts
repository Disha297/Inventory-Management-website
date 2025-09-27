import {
  users,
  categories,
  inventoryItems,
  inventoryTransactions,
  reports,
  notifications,
  settings,
  aiPredictions,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type InventoryItem,
  type InsertInventoryItem,
  type InventoryTransaction,
  type InsertInventoryTransaction,
  type Report,
  type InsertReport,
  type Notification,
  type InsertNotification,
  type Setting,
  type InsertSetting,
  type AiPrediction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, lt } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Inventory operations
  getInventoryItems(): Promise<InventoryItem[]>;
  getInventoryItem(id: string): Promise<InventoryItem | undefined>;
  createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem>;
  updateInventoryItem(id: string, item: Partial<InsertInventoryItem>): Promise<InventoryItem | undefined>;
  deleteInventoryItem(id: string): Promise<boolean>;
  getLowStockItems(): Promise<InventoryItem[]>;

  // Transaction operations
  getInventoryTransactions(itemId?: string): Promise<InventoryTransaction[]>;
  createInventoryTransaction(transaction: InsertInventoryTransaction): Promise<InventoryTransaction>;

  // Report operations
  getReports(): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;

  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<boolean>;

  // Settings operations
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;

  // AI predictions
  getAiPredictions(itemId?: string): Promise<AiPrediction[]>;
  createAiPrediction(prediction: Omit<AiPrediction, 'id' | 'createdAt'>): Promise<AiPrediction>;

  // Dashboard stats
  getDashboardStats(): Promise<{
    totalItems: number;
    lowStockItems: number;
    totalValue: number;
    categoriesCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const [updated] = await db
      .update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Inventory operations
  async getInventoryItems(): Promise<InventoryItem[]> {
    return await db.select().from(inventoryItems).orderBy(inventoryItems.name);
  }

  async getInventoryItem(id: string): Promise<InventoryItem | undefined> {
    const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, id));
    return item;
  }

  async createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem> {
    const [newItem] = await db.insert(inventoryItems).values(item).returning();
    return newItem;
  }

  async updateInventoryItem(id: string, item: Partial<InsertInventoryItem>): Promise<InventoryItem | undefined> {
    const [updated] = await db
      .update(inventoryItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(inventoryItems.id, id))
      .returning();
    return updated;
  }

  async deleteInventoryItem(id: string): Promise<boolean> {
    const result = await db.delete(inventoryItems).where(eq(inventoryItems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getLowStockItems(): Promise<InventoryItem[]> {
    return await db
      .select()
      .from(inventoryItems)
      .where(sql`${inventoryItems.currentStock} <= ${inventoryItems.minThreshold}`)
      .orderBy(inventoryItems.currentStock);
  }

  // Transaction operations
  async getInventoryTransactions(itemId?: string): Promise<InventoryTransaction[]> {
    const query = db.select().from(inventoryTransactions);
    
    if (itemId) {
      return await query.where(eq(inventoryTransactions.itemId, itemId)).orderBy(desc(inventoryTransactions.createdAt));
    }
    
    return await query.orderBy(desc(inventoryTransactions.createdAt)).limit(50);
  }

  async createInventoryTransaction(transaction: InsertInventoryTransaction): Promise<InventoryTransaction> {
    const [newTransaction] = await db.insert(inventoryTransactions).values(transaction).returning();
    
    // Update inventory item stock based on transaction
    if (transaction.itemId) {
      const item = await this.getInventoryItem(transaction.itemId);
      if (item) {
        let newStock = item.currentStock ?? 0;
        if (transaction.type === 'in') {
          newStock += transaction.quantity;
        } else if (transaction.type === 'out') {
          newStock -= transaction.quantity;
        } else if (transaction.type === 'adjustment') {
          newStock = transaction.quantity;
        }
        
        await this.updateInventoryItem(transaction.itemId, { currentStock: newStock });
      }
    }
    
    return newTransaction;
  }

  // Report operations
  async getReports(): Promise<Report[]> {
    return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Settings operations
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting;
  }

  async setSetting(setting: InsertSetting): Promise<Setting> {
    const [newSetting] = await db
      .insert(settings)
      .values(setting)
      .onConflictDoUpdate({
        target: settings.key,
        set: {
          value: setting.value,
          updatedAt: new Date(),
        },
      })
      .returning();
    return newSetting;
  }

  // AI predictions
  async getAiPredictions(itemId?: string): Promise<AiPrediction[]> {
    const query = db.select().from(aiPredictions);
    
    if (itemId) {
      return await query.where(eq(aiPredictions.itemId, itemId)).orderBy(desc(aiPredictions.createdAt));
    }
    
    return await query.orderBy(desc(aiPredictions.createdAt)).limit(10);
  }

  async createAiPrediction(prediction: Omit<AiPrediction, 'id' | 'createdAt'>): Promise<AiPrediction> {
    const [newPrediction] = await db.insert(aiPredictions).values(prediction).returning();
    return newPrediction;
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    totalItems: number;
    lowStockItems: number;
    totalValue: number;
    categoriesCount: number;
  }> {
    const [totalItemsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(inventoryItems);

    const [lowStockResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(inventoryItems)
      .where(sql`${inventoryItems.currentStock} <= ${inventoryItems.minThreshold}`);

    const [totalValueResult] = await db
      .select({ 
        value: sql<number>`sum(${inventoryItems.currentStock} * ${inventoryItems.unitPrice})` 
      })
      .from(inventoryItems);

    const [categoriesResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(categories);

    return {
      totalItems: totalItemsResult.count || 0,
      lowStockItems: lowStockResult.count || 0,
      totalValue: totalValueResult.value || 0,
      categoriesCount: categoriesResult.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
