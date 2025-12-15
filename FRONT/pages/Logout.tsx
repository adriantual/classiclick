import { useEffect } from "react";
import { logoutUser } from "@/lib/users";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function Logout() {
  useEffect(() => {
    logoutUser();
  }, []);

  return (
    <main className="container grid min-h-[calc(100vh-8rem)] place-items-center py-10 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-extrabold">
          ¡Gracias por visitar Classiclick!
        </h1>
        <p className="text-muted-foreground">
          Cerraste sesión correctamente. Te esperamos pronto de vuelta.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/">
            <Button>Volver al Home</Button>
          </Link>
          <Link to="/login">
            <Button variant="outline">Ingresar de nuevo</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
