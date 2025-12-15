import HeroCarousel from "@/components/HeroCarousel";
import CategoryPills from "@/components/CategoryPills";
import ListingCard from "@/components/ListingCard";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ClassifiedsService from "@/lib/services/listingsService";
import CategoriesService from "@/lib/services/categoriesService";
import { Clasificado } from "@shared/api";

export default function Index() {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [testResult, setTestResult] = useState<string>("");

  // Función para probar la conectividad
  const testBackendConnection = async () => {
    setTestResult("Probando conexión...");
    try {
      const response = await fetch('http://localhost:8080/api/classifieds?page=0&size=1');
      console.log('🔍 Test response:', response);
      
      if (response.ok) {
        const data = await response.json();
        setTestResult(`✅ Conexión exitosa! Datos: ${JSON.stringify(data).substring(0, 100)}...`);
      } else {
        setTestResult(`❌ Error ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      setTestResult(`❌ Error de conexión: ${error.message}`);
    }
  };

  // Obtener clasificados del backend
  const { data: classifiedsData, isLoading, error } = useQuery({
    queryKey: ['classifieds', page],
    queryFn: async () => {
      console.log('🔍 Obteniendo clasificados...');
      try {
        const result = await ClassifiedsService.getAll(page, 12);
        console.log('✅ Clasificados obtenidos:', result);
        console.log('📊 Total clasificados:', result?.clasificados?.length || 0);
        return result;
      } catch (err) {
        console.error('❌ Error obteniendo clasificados:', err);
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 1,
  });

  // Obtener categorías para mostrar nombres
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => CategoriesService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });

  const classifieds = classifiedsData?.clasificados || [];

  // Filtrar por categoría si está seleccionada
  const filtered = useMemo(() => {
    if (!selectedCat) return classifieds;
    return classifieds.filter((item) => item.categoriaId === selectedCat);
  }, [classifieds, selectedCat]);

  if (isLoading) {
    return (
      <main className="space-y-8">
        <section className="container pt-6">
          <HeroCarousel />
        </section>
        <section className="container">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Categorías populares</h2>
          </div>
          <CategoryPills onSelect={(c) => setSelectedCat(c)} />
        </section>
        <section className="container pb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Cargando clasificados...</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="space-y-8">
        <section className="container pt-6">
          <HeroCarousel />
        </section>
        <section className="container pb-10">
          <div className="text-center py-8">
            <h2 className="text-xl font-bold text-red-600 mb-2">Error al cargar clasificados</h2>
            <p className="text-muted-foreground mb-4">
              No se pudieron cargar los clasificados. Verifica que el backend esté ejecutándose.
            </p>
            <div className="bg-gray-100 p-4 rounded-lg mb-4 text-left">
              <p className="text-sm font-mono">
                <strong>Error:</strong> {error.message}
              </p>
              <p className="text-sm font-mono mt-2">
                <strong>URL:</strong> http://localhost:8080/api/classifieds?page=0&size=12
              </p>
              <p className="text-sm font-mono mt-2">
                <strong>Verifica:</strong> 
                <br />• Backend ejecutándose en puerto 8080
                <br />• Endpoint /api/classifieds disponible
                <br />• CORS configurado correctamente
              </p>
            </div>
            <div className="flex gap-2 justify-center">
              <Button onClick={() => window.location.reload()}>
                Reintentar
              </Button>
              <Button variant="outline" onClick={testBackendConnection}>
                Probar Conexión
              </Button>
            </div>
            {testResult && (
              <div className="mt-4 p-3 bg-gray-100 rounded-lg">
                <p className="text-sm font-mono">{testResult}</p>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="space-y-8">
      <section className="container pt-6">
        <HeroCarousel />
      </section>

      <section className="container">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Categorías populares</h2>
          <Button
            variant="ghost"
            onClick={() => setSelectedCat(null)}
            className="hidden md:inline-flex"
          >
            Ver todas
          </Button>
        </div>
        <CategoryPills onSelect={(c) => setSelectedCat(c)} />
      </section>

      <section className="container pb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Últimos clasificados {selectedCat ? `· ${categories.find(c => c.id === selectedCat)?.nombre || 'Categoría'}` : ""}
          </h2>
          <Link to="/publicar">
            <Button>Publicar clasificado</Button>
          </Link>
        </div>
        {filtered.length === 0 ? (
          <p className="text-muted-foreground">
            No hay resultados para esta categoría.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
