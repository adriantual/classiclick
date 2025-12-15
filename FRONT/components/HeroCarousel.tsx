import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?q=80&w=1750&auto=format&fit=crop",
    title: "Encontrá lo que buscás",
    subtitle:
      "Tecnología, autos, inmuebles y mucho más. Descubrí miles de oportunidades cerca tuyo.",
    cta: "Explorar clasificados",
  },
  {
    image:
      "https://images.unsplash.com/photo-1550957885-eba4fcbce3fb?q=80&w=1750&auto=format&fit=crop",
    title: "Vendé en minutos",
    subtitle:
      "Publicá gratis y llegá a miles de personas. Simple, rápido y seguro.",
    cta: "Publicar ahora",
  },
  {
    image:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1750&auto=format&fit=crop",
    title: "Ofertas imperdibles",
    subtitle:
      "Aprovechá descuentos y promociones especiales en productos destacados.",
    cta: "Ver destacados",
  },
];

export default function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, dragFree: true });
  const [index, setIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    const id = setInterval(() => emblaApi.scrollNext(), 5000);
    return () => clearInterval(id);
  }, [emblaApi, onSelect]);

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card">
      <div className="embla" ref={emblaRef}>
        <div className="flex">
          {slides.map((s, i) => (
            <div key={i} className="min-w-0 flex-[0_0_100%]">
              <div className="relative h-[420px] w-full">
                <img
                  src={s.image}
                  alt={s.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center text-white">
                  <h2 className="text-3xl font-extrabold md:text-5xl drop-shadow-sm">
                    {s.title}
                  </h2>
                  <p className="max-w-2xl text-sm md:text-base opacity-95">
                    {s.subtitle}
                  </p>

                  <div className="mt-1 flex w-full max-w-xl gap-2">
                    <Input
                      placeholder="Buscar productos, servicios, empleos..."
                      className="h-12 bg-white/90 text-black placeholder:text-slate-500"
                    />
                    <Button className="h-12 px-6">Buscar</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {slides.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${index === i ? "bg-white" : "bg-white/50"}`}
          />
        ))}
      </div>
    </div>
  );
}
