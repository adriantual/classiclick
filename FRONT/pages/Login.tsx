import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthService from "@/lib/services/authService";
import { LoginRequest } from "@shared/api";

const Schema = z.object({
  correoOUsuario: z.string().min(1, "Email o usuario requerido"),
  contraseña: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormValues = z.infer<typeof Schema>;

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(Schema),
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      const loginData: LoginRequest = {
        correoOUsuario: values.correoOUsuario,
        contraseña: values.contraseña,
      };

      const user = await AuthService.login(loginData);
      
      toast.success("Sesión iniciada", {
        description: `Bienvenido/a ${user.nombre}!`,
      });
      
      navigate("/");
      
    } catch (error: any) {
      toast.error("Error al iniciar sesión", {
        description: error.message || "Credenciales inválidas",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container grid min-h-[calc(100vh-8rem)] place-items-center py-10">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
        <h1 className="mb-6 text-center text-2xl font-bold">Ingresar</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="correoOUsuario">Email o nombre de usuario</Label>
            <Input
              id="correoOUsuario"
              type="text"
              placeholder="tu@correo.com o mi_usuario"
              {...register("correoOUsuario")}
            />
            {formState.errors.correoOUsuario && (
              <p className="text-sm text-destructive">
                {formState.errors.correoOUsuario.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="contraseña">Contraseña</Label>
            <Input id="contraseña" type="password" {...register("contraseña")} />
            {formState.errors.contraseña && (
              <p className="text-sm text-destructive">
                {formState.errors.contraseña.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Iniciando sesión..." : "Ingresar"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿No tenés cuenta?{" "}
          <Link to="/signup" className="text-primary underline">
            Crear cuenta
          </Link>
        </p>
      </div>
    </main>
  );
}
