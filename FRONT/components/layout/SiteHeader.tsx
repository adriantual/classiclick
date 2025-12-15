import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, LogIn } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function SiteHeader() {
  const { pathname } = useLocation();
  const hideSearch = pathname === "/login" || pathname === "/signup";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">
            C
          </div>
          <span className="text-lg font-extrabold tracking-tight">
            Classiclick
          </span>
        </Link>

        {!hideSearch && (
          <div className="hidden w-full max-w-xl items-center gap-2 md:flex">
            <Input placeholder="Buscar en Classiclick" className="h-10" />
          </div>
        )}

        <nav className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/publicar">
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Publicar
            </Button>
          </Link>
          <Link to="/perfil">
            <Button variant="ghost">Perfil</Button>
          </Link>
          <Link to="/admin">
            <Button variant="outline">Admin</Button>
          </Link>
          <Link to="/logout">
            <Button variant="outline">Salir</Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" className="gap-2">
              <LogIn className="h-4 w-4" /> Ingresar
            </Button>
          </Link>
          <Link to="/signup">
            <Button variant="ghost">Crear cuenta</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
