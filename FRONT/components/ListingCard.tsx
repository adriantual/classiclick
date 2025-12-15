import { Card, CardContent } from "@/components/ui/card";
import { Clasificado } from "@shared/api";
import { Badge } from "@/components/ui/badge";

export default function ListingCard({ item }: { item: Clasificado }) {
  const price = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(item.precioDecimal);

  return (
    <Card className="overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/3] w-full">
        <img
          src={item.imagenUrl || "https://via.placeholder.com/400x300?text=Sin+imagen"}
          alt={item.nombre}
          className="h-full w-full object-cover"
        />
        <div className="absolute left-2 top-2">
          <Badge variant="secondary" className="backdrop-blur bg-secondary/80">
            {item.categoriaNombre}
          </Badge>
        </div>
      </div>
      <CardContent className="space-y-1.5 py-4">
        <h3 className="line-clamp-1 text-base font-semibold">{item.nombre}</h3>
        <p className="text-primary text-lg font-bold">{price}</p>
        <p className="text-sm text-muted-foreground">{item.descripcion}</p>
      </CardContent>
    </Card>
  );
}
