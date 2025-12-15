import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import ClassifiedsService from "@/lib/services/listingsService";
import CategoriesService from "@/lib/services/categoriesService";
import { CreateClasificadoRequest, UpdateClasificadoRequest } from "@shared/api";

const Schema = z.object({
  nombre: z.string().min(3, "Muy corto"),
  descripcion: z.string().min(10, "Muy corta"),
  categoriaId: z.string().min(1, "Categoría requerida"),
  precioDecimal: z.coerce.number().min(0, "Precio inválido"),
  imagenUrl: z.string().url("URL inválida").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof Schema>;

export default function Publicar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editing = searchParams.get("editing");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verificar autenticación
  const [authError, setAuthError] = useState<string | null>(null);
  
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('currentUser');
    
    console.log('🔐 Token en Publicar:', token);
    console.log('👤 Usuario en Publicar:', user);
    
    if (!token || !user) {
      console.log('❌ Usuario no autenticado');
      setAuthError('Necesitás iniciar sesión para publicar un clasificado');
    } else {
      setAuthError(null);
    }
  }, []);

  const { register, handleSubmit, formState, control, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      categoriaId: "",
      precioDecimal: 0,
      imagenUrl: "",
    },
  });

  // Obtener categorías para el select
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => CategoriesService.getAll(),
    staleTime: 10 * 60 * 1000,
  });

  // Mutation para crear clasificado
  const createMutation = useMutation({
    mutationFn: (data: CreateClasificadoRequest) => ClassifiedsService.create(data),
    onSuccess: () => {
      toast.success("Clasificado creado exitosamente");
      navigate("/");
    },
    onError: (error: any) => {
      toast.error("Error al crear clasificado", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  // Mutation para actualizar clasificado
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateClasificadoRequest }) => 
      ClassifiedsService.update(id, data),
    onSuccess: () => {
      toast.success("Clasificado actualizado exitosamente");
      navigate("/");
    },
    onError: (error: any) => {
      toast.error("Error al actualizar clasificado", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const data = {
        nombre: values.nombre,
        descripcion: values.descripcion,
        categoriaId: values.categoriaId,
        precioDecimal: values.precioDecimal,
        imagenUrl: values.imagenUrl || undefined,
      };

      if (editing) {
        updateMutation.mutate({ id: editing, data });
      } else {
        createMutation.mutate(data);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending || isSubmitting;

  // Mostrar mensaje de error si no está autenticado
  if (authError) {
    return (
      <main className="container max-w-2xl py-10">
        <div className="rounded-xl border bg-card p-6 shadow-sm text-center">
          <h1 className="mb-4 text-2xl font-bold text-red-600">Acceso Restringido</h1>
          <p className="mb-6 text-muted-foreground">{authError}</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => navigate('/login')}>
              Iniciar Sesión
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Volver al Inicio
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container max-w-2xl py-10">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold">
          {editing ? "Editar clasificado" : "Publicar nuevo clasificado"}
        </h1>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="nombre">Título del clasificado</Label>
            <Input
              id="nombre"
              placeholder="Ej: iPhone 15 Pro Max 256GB"
              {...register("nombre")}
            />
            {formState.errors.nombre && (
              <p className="text-sm text-destructive">
                {formState.errors.nombre.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              placeholder="Describe tu producto o servicio..."
              rows={4}
              {...register("descripcion")}
            />
            {formState.errors.descripcion && (
              <p className="text-sm text-destructive">
                {formState.errors.descripcion.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoriaId">Categoría</Label>
            <Select
              onValueChange={(value) => setValue("categoriaId", value)}
              disabled={categoriesLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formState.errors.categoriaId && (
              <p className="text-sm text-destructive">
                {formState.errors.categoriaId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="precioDecimal">Precio (ARS)</Label>
            <Input
              id="precioDecimal"
              type="number"
              step="0.01"
              placeholder="0"
              {...register("precioDecimal", { valueAsNumber: true })}
            />
            {formState.errors.precioDecimal && (
              <p className="text-sm text-destructive">
                {formState.errors.precioDecimal.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="imagenUrl">URL de imagen (opcional)</Label>
            <Input
              id="imagenUrl"
              type="url"
              placeholder="https://ejemplo.com/imagen.jpg"
              {...register("imagenUrl")}
            />
            {formState.errors.imagenUrl && (
              <p className="text-sm text-destructive">
                {formState.errors.imagenUrl.message}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading ? "Guardando..." : editing ? "Actualizar" : "Publicar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/")}
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}