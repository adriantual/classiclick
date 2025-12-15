import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ClassifiedsService from "@/lib/services/listingsService";
import CategoriesService from "@/lib/services/categoriesService";
import { toast } from "sonner";
import { CreateCategoriaRequest } from "@shared/api";

export default function Admin() {
  const [newCategoryName, setNewCategoryName] = useState("");
  const queryClient = useQueryClient();

  // Obtener clasificados pendientes
  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['classifieds', 'pending'],
    queryFn: () => ClassifiedsService.getPending(0, 50),
    refetchInterval: 30000, // Refrescar cada 30 segundos
  });

  // Obtener categorías
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => CategoriesService.getAll(),
  });

  const pendingClassifieds = pendingData?.clasificados || [];

  // Mutation para aprobar clasificado
  const approveMutation = useMutation({
    mutationFn: (id: string) => ClassifiedsService.approve(id),
    onSuccess: () => {
      toast.success("Clasificado aprobado");
      queryClient.invalidateQueries({ queryKey: ['classifieds'] });
    },
    onError: (error: any) => {
      toast.error("Error al aprobar clasificado", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  // Mutation para crear categoría
  const createCategoryMutation = useMutation({
    mutationFn: (data: CreateCategoriaRequest) => CategoriesService.create(data),
    onSuccess: () => {
      toast.success("Categoría creada exitosamente");
      setNewCategoryName("");
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      toast.error("Error al crear categoría", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  // Mutation para eliminar categoría
  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) => CategoriesService.delete(id),
    onSuccess: () => {
      toast.success("Categoría eliminada");
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      toast.error("Error al eliminar categoría", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  const handleApprove = (id: string) => {
    approveMutation.mutate(id);
  };

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) {
      toast.error("El nombre de la categoría no puede estar vacío");
      return;
    }
    createCategoryMutation.mutate({ nombre: newCategoryName.trim() });
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm("¿Estás seguro de que querés eliminar esta categoría?")) {
      deleteCategoryMutation.mutate(id);
    }
  };

  if (pendingLoading || categoriesLoading) {
    return (
      <main className="container py-10">
        <div className="text-center">
          <p>Cargando panel de administración...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-10">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Panel de Administración</h1>
          <p className="text-muted-foreground">
            Gestioná clasificados pendientes y categorías
          </p>
        </div>

        {/* Clasificados Pendientes */}
        <Card>
          <CardHeader>
            <CardTitle>
              Clasificados Pendientes ({pendingClassifieds.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingClassifieds.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No hay clasificados pendientes de aprobación
              </p>
            ) : (
              <div className="space-y-4">
                {pendingClassifieds.map((classified) => (
                  <div
                    key={classified.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{classified.nombre}</h3>
                      <p className="text-sm text-muted-foreground">
                        {classified.descripcion}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          {classified.categoriaNombre}
                        </Badge>
                        <span className="text-sm font-medium">
                          {ClassifiedsService.formatPrice(classified.precioDecimal)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Por: {classified.usuarioNombre} - {new Date(classified.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(classified.id)}
                        disabled={approveMutation.isPending}
                      >
                        {approveMutation.isPending ? "Aprobando..." : "Aprobar"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gestión de Categorías */}
        <Card>
          <CardHeader>
            <CardTitle>Gestión de Categorías</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="newCategory">Nueva categoría</Label>
                <Input
                  id="newCategory"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nombre de la categoría"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleCreateCategory}
                  disabled={createCategoryMutation.isPending}
                >
                  {createCategoryMutation.isPending ? "Creando..." : "Crear"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Categorías existentes</Label>
              <div className="grid gap-2">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <span className="font-medium">{category.nombre}</span>
                      <p className="text-sm text-muted-foreground">
                        {category.cantidadClasificados} clasificados
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteCategory(category.id)}
                      disabled={deleteCategoryMutation.isPending}
                    >
                      Eliminar
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}