export interface InventoryItem {
    id: string;
    name: string;
    description: string | null;
    currentStock: number;
    reorderLevel: number;
    supplier: string | null;
    categoryId: string | null;
    createdAt: string;
    updatedAt: string;
  }
  
  // The data needed to create a new item (without id, createdAt, etc.)
  export type NewInventoryItem = Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>;
  
  const API_BASE_URL = '/api';
  
  /**
   * Fetches all inventory items from the server.
   */
  export async function getInventoryItems(): Promise<InventoryItem[]> {
    const response = await fetch(`${API_BASE_URL}/inventory`);
    if (!response.ok) throw new Error('Failed to fetch inventory items');
    return response.json();
  }
  
  /**
   * Creates a new inventory item.
   */
  export async function createInventoryItem(itemData: NewInventoryItem): Promise<InventoryItem> {
    const response = await fetch(`${API_BASE_URL}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });
    if (!response.ok) throw new Error('Failed to create inventory item');
    return response.json();
  }
  
  /**
   * Deletes an inventory item by its ID.
   */
  export async function deleteInventoryItem(id: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/inventory/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete inventory item');
    return response.json();
  }