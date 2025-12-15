import { 
  Clasificado, 
  ClasificadoListResponse,
  CreateClasificadoRequest,
  UpdateClasificadoRequest,
  ChangeStatusRequest,
  ClasificadoOperationResponse
} from '@shared/api';
import { apiClient, apiConfig } from '@/lib/api';

export class ClassifiedsService {
  // ===== OBTENER CLASIFICADOS =====
  static async getAll(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    const url = `${apiConfig.endpoints.classifieds.getAll}?${params}`;
    console.log('🌐 Llamando a URL:', url);
    console.log('🔧 API Base URL:', apiConfig.baseUrl);
    
    return apiClient.get<ClasificadoListResponse>(url);
  }

  static async getById(id: string): Promise<Clasificado> {
    return apiClient.get<Clasificado>(apiConfig.endpoints.classifieds.getById(id));
  }

  static async getMy(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getMy}?${params}`
    );
  }

  static async getPending(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getPending}?${params}`
    );
  }

  // ===== GESTIÓN DE CLASIFICADOS =====
  static async create(classified: CreateClasificadoRequest): Promise<ClasificadoOperationResponse> {
    console.log('📝 Creando clasificado:', classified);
    console.log('🔑 Token de acceso:', localStorage.getItem('accessToken'));
    
    return apiClient.post<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.create, 
      classified
    );
  }

  static async update(id: string, classified: UpdateClasificadoRequest): Promise<ClasificadoOperationResponse> {
    return apiClient.patch<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.update(id), 
      classified
    );
  }

  static async delete(id: string): Promise<ClasificadoOperationResponse> {
    return apiClient.delete<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.delete(id)
    );
  }

  static async changeStatus(id: string, status: ChangeStatusRequest): Promise<ClasificadoOperationResponse> {
    return apiClient.patch<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.changeStatus(id), 
      status
    );
  }

  // ===== FUNCIONES DE ADMIN =====
  static async approve(id: string): Promise<ClasificadoOperationResponse> {
    return apiClient.post<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.approve(id)
    );
  }

  // ===== UTILIDADES =====
  static async search(query: string, page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getAll}?${params}`
    );
  }

  static formatPrice(price: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(price);
  }

  static getStatusLabel(status: string): string {
    const statusLabels: Record<string, string> = {
      'ACTIVO': 'Activo',
      'VENDIDO': 'Vendido',
      'PENDIENTE_A_CONFIRMAR': 'Pendiente',
      'DESACTIVADO': 'Desactivado'
    };
    return statusLabels[status] || status;
  }

  static getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      'ACTIVO': 'bg-green-100 text-green-800',
      'VENDIDO': 'bg-blue-100 text-blue-800',
      'PENDIENTE_A_CONFIRMAR': 'bg-yellow-100 text-yellow-800',
      'DESACTIVADO': 'bg-gray-100 text-gray-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  }
}

export default ClassifiedsService;