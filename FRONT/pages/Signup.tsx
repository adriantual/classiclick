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
import { RegisterRequest } from "@shared/api";

const Schema = z
  .object({
    nombre: z.string().min(2, "Mínimo 2 caracteres"),
    apellido: z.string().min(2, "Mínimo 2 caracteres"),
    email: z.string().email("Email inválido"),
    telefono: z.string().min(8, "Teléfono inválido").regex(/^[\d\s\-\+\(\)]+$/, "Formato de teléfono inválido"),
    nombreUsuario: z.string().min(3, "Mínimo 3 caracteres").regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guiones bajos"),
    password: z.string().min(6, "Mínimo 6 caracteres"),
    confirm: z.string().min(6, "Mínimo 6 caracteres"),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"],
  });

type FormValues = z.infer<typeof Schema>;

export default function Signup() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(Schema),
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      // Mapear datos del frontend al formato del backend
      const registerData: RegisterRequest = {
        nombre: values.nombre,
        apellido: values.apellido,
        correo: values.email,
        contraseña: values.password,
        telefono: values.telefono,
        nombreUsuario: values.nombreUsuario
      };

      // Llamar al servicio de autenticación
      await AuthService.register(registerData);
      
      toast.success("Cuenta creada exitosamente", {
        description: `¡Bienvenido/a ${values.nombre}! Ya podés iniciar sesión.`,
      });
      
      // Redirigir al login
      navigate("/login");
      
    } catch (error: any) {
      toast.error("Error al crear cuenta", {
        description: error.message || "Ocurrió un error inesperado. Intentalo nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container grid min-h-[calc(100vh-8rem)] place-items-center py-10">
      <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-sm">
        <h1 className="mb-6 text-center text-2xl font-bold">Crear cuenta</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input id="nombre" {...register("nombre")} />
              {formState.errors.nombre && (
                <p className="text-sm text-destructive">
                  {formState.errors.nombre.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="apellido">Apellido</Label>
              <Input id="apellido" {...register("apellido")} />
              {formState.errors.apellido && (
                <p className="text-sm text-destructive">
                  {formState.errors.apellido.message}
                </p>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@correo.com"
              {...register("email")}
            />
            {formState.errors.email && (
              <p className="text-sm text-destructive">
                {formState.errors.email.message}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input
              id="telefono"
              type="tel"
              placeholder="+54 9 11 1234-5678"
              {...register("telefono")}
            />
            {formState.errors.telefono && (
              <p className="text-sm text-destructive">
                {formState.errors.telefono.message}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nombreUsuario">Nombre de usuario</Label>
            <Input
              id="nombreUsuario"
              placeholder="mi_usuario123"
              {...register("nombreUsuario")}
            />
            {formState.errors.nombreUsuario && (
              <p className="text-sm text-destructive">
                {formState.errors.nombreUsuario.message}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input id="password" type="password" {...register("password")} />
            {formState.errors.password && (
              <p className="text-sm text-destructive">
                {formState.errors.password.message}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirmar contraseña</Label>
            <Input id="confirm" type="password" {...register("confirm")} />
            {formState.errors.confirm && (
              <p className="text-sm text-destructive">
                {formState.errors.confirm.message}
              </p>
            )}
          </div>
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Creando cuenta..." : "Crear cuenta"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="text-primary underline">
            Ingresar
          </Link>
        </p>
      </div>
    </main>
  );
}
