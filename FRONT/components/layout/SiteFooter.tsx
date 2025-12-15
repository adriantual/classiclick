export default function SiteFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="container flex flex-col items-center justify-between gap-4 py-8 md:h-16 md:flex-row">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Classiclick. Todos los derechos
          reservados.
        </p>
        <div className="text-sm text-muted-foreground">
          Hecho con ❤️ para tus clasificados.
        </div>
      </div>
    </footer>
  );
}
