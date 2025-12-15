import { 
  Categoria, 
  CategoriaListResponse,
  CreateCategoriaRequest,
  UpdateCategoriaRequest,
  CategoriaOperationResponse
} from '@shared/api';
import { apiClient, apiConfig } from '@/lib/api';

export class CategoriesService {
  // ===== OBTENER CATEGORÍAS =====
  static async getAll(): Promise<CategoriaListResponse> {
    return apiClient.get<CategoriaListResponse>(apiConfig.endpoints.categories.getAll);
  }

  // ===== GESTIÓN DE CATEGORÍAS (SOLO ADMIN) =====
  static async create(category: CreateCategoriaRequest): Promise<CategoriaOperationResponse> {
    return apiClient.post<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.create, 
      category
    );
  }

  static async update(id: string, category: UpdateCategoriaRequest): Promise<CategoriaOperationResponse> {
    return apiClient.patch<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.update(id), 
      category
    );
  }

  static async delete(id: string): Promise<CategoriaOperationResponse> {
    return apiClient.delete<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.delete(id)
    );
  }

  // ===== UTILIDADES =====
  static async getCategoriesForSelect(): Promise<Array<{value: string, label: string}>> {
    try {
      const categories = await this.getAll();
      return categories.map(cat => ({
        value: cat.id,
        label: cat.nombre
      }));
    } catch (error) {
      console.error('Error obteniendo categorías:', error);
      return [];
    }
  }

  static findCategoryById(categories: Categoria[], id: string): Categoria | undefined {
    return categories.find(cat => cat.id === id);
  }

  static getCategoryName(categories: Categoria[], id: string): string {
    const category = this.findCategoryById(categories, id);
    return category?.nombre || 'Categoría no encontrada';
  }
}

export default CategoriesService;


