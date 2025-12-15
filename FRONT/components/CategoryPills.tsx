import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import CategoriesService from "@/lib/services/categoriesService";
import { Categoria } from "@shared/api";
import {
  Car,
  Home,
  Briefcase,
  Wrench,
  Laptop,
  Sofa,
  PawPrint,
  Shirt,
  Dumbbell,
  Gamepad2,
  Tag,
} from "lucide-react";

const iconMap: Record<string, JSX.Element> = {
  Autos: <Car className="h-4 w-4" />,
  Inmuebles: <Home className="h-4 w-4" />,
  Empleo: <Briefcase className="h-4 w-4" />,
  Servicios: <Wrench className="h-4 w-4" />,
  Tecnología: <Laptop className="h-4 w-4" />,
  Hogar: <Sofa className="h-4 w-4" />,
  Mascotas: <PawPrint className="h-4 w-4" />,
  Moda: <Shirt className="h-4 w-4" />,
  Deportes: <Dumbbell className="h-4 w-4" />,
  Juegos: <Gamepad2 className="h-4 w-4" />,
};

export default function CategoryPills({
  onSelect,
}: {
  onSelect?: (c: string) => void;
}) {
  const { data: categories = [], isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: () => CategoriesService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });

  if (isLoading) {
    return (
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto py-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 w-20 bg-gray-200 animate-pulse rounded-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">Error al cargar categorías</p>
      </div>
    );
  }

  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto py-1">
      {categories.map((category) => (
        <Button
          key={category.id}
          variant="secondary"
          className="shrink-0 rounded-full px-4"
          onClick={() => onSelect?.(category.id)}
        >
          <span className="mr-2 text-primary">
            {iconMap[category.nombre] ?? <Tag className="h-4 w-4" />}
          </span>
          {category.nombre}
        </Button>
      ))}
    </div>
  );
}
