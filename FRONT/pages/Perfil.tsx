import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AuthService from "@/lib/services/authService";
import ClassifiedsService from "@/lib/services/listingsService";
import { UpdateUserRequest, ChangePasswordRequest } from "@shared/api";

const ProfileSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  apellido: z.string().min(2, "Mínimo 2 caracteres"),
  telefono: z.string().min(8, "Teléfono inválido"),
  nombreUsuario: z.string().min(3, "Mínimo 3 caracteres"),
});

const PasswordSchema = z.object({
  contraseñaActual: z.string().min(6, "Mínimo 6 caracteres"),
  nuevaContraseña: z.string().min(6, "Mínimo 6 caracteres"),
  confirmarContraseña: z.string().min(6, "Mínimo 6 caracteres"),
}).refine((data) => data.nuevaContraseña === data.confirmarContraseña, {
  message: "Las contraseñas no coinciden",
  path: ["confirmarContraseña"],
});

type ProfileFormValues = z.infer<typeof ProfileSchema>;
type PasswordFormValues = z.infer<typeof PasswordSchema>;

export default function Perfil() {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const queryClient = useQueryClient();

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: profileFormState, reset: resetProfile } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, formState: passwordFormState, reset: resetPassword } = useForm<PasswordFormValues>({
    resolver: zodResolver(PasswordSchema),
  });

  // Obtener perfil del usuario desde localStorage (temporal)
  const user = AuthService.getUser();
  const userLoading = false;

  // Obtener clasificados del usuario
  const { data: myClassifiedsData, isLoading: classifiedsLoading } = useQuery({
    queryKey: ['classifieds', 'my'],
    queryFn: () => ClassifiedsService.getMy(0, 50),
    enabled: !!user,
  });

  // Mutation para actualizar perfil
  const updateProfileMutation = useMutation({
    mutationFn: (data: UpdateUserRequest) => AuthService.updateProfile(data),
    onSuccess: () => {
      toast.success("Perfil actualizado exitosamente");
      setIsEditingProfile(false);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error: any) => {
      toast.error("Error al actualizar perfil", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  // Mutation para cambiar contraseña
  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordRequest) => AuthService.changePassword(data),
    onSuccess: () => {
      toast.success("Contraseña cambiada exitosamente");
      setIsChangingPassword(false);
      resetPassword();
    },
    onError: (error: any) => {
      toast.error("Error al cambiar contraseña", {
        description: error.message || "Intentalo nuevamente",
      });
    },
  });

  // Cargar datos del usuario en el formulario
  useState(() => {
    if (user) {
      resetProfile({
        nombre: user.nombre,
        apellido: user.apellido,
        telefono: user.telefono,
        nombreUsuario: user.nombreUsuario,
      });
    }
  });

  const handleProfileUpdate = (values: ProfileFormValues) => {
    updateProfileMutation.mutate(values);
  };

  const handlePasswordChange = (values: PasswordFormValues) => {
    changePasswordMutation.mutate({
      contraseñaActual: values.contraseñaActual,
      nuevaContraseña: values.nuevaContraseña,
    });
  };

  const myClassifieds = myClassifiedsData?.clasificados || [];

  if (userLoading) {
    return (
      <main className="container py-10">
        <div className="text-center">
          <p>Cargando perfil...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container py-10">
        <div className="text-center">
          <p>No se pudo cargar el perfil. Iniciá sesión nuevamente.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container max-w-4xl py-10">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Mi Perfil</h1>
          <p className="text-muted-foreground">
            Gestioná tu información personal y tus clasificados
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Información Personal */}
          <Card>
            <CardHeader>
              <CardTitle>Información Personal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isEditingProfile ? (
                <div className="space-y-2">
                  <div>
                    <Label>Nombre completo</Label>
                    <p className="text-sm">{user.nombre} {user.apellido}</p>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="text-sm">{user.correo}</p>
                  </div>
                  <div>
                    <Label>Teléfono</Label>
                    <p className="text-sm">{user.telefono}</p>
                  </div>
                  <div>
                    <Label>Nombre de usuario</Label>
                    <p className="text-sm">{user.nombreUsuario}</p>
                  </div>
                  <div>
                    <Label>Rol</Label>
                    <Badge variant={user.rol === 'ADMIN' ? 'default' : 'secondary'}>
                      {user.rol}
                    </Badge>
                  </div>
                  <Button onClick={() => setIsEditingProfile(true)} className="mt-4">
                    Editar perfil
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleProfileSubmit(handleProfileUpdate)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Nombre</Label>
                    <Input id="nombre" {...registerProfile("nombre")} />
                    {profileFormState.errors.nombre && (
                      <p className="text-sm text-destructive">
                        {profileFormState.errors.nombre.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apellido">Apellido</Label>
                    <Input id="apellido" {...registerProfile("apellido")} />
                    {profileFormState.errors.apellido && (
                      <p className="text-sm text-destructive">
                        {profileFormState.errors.apellido.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input id="telefono" {...registerProfile("telefono")} />
                    {profileFormState.errors.telefono && (
                      <p className="text-sm text-destructive">
                        {profileFormState.errors.telefono.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nombreUsuario">Nombre de usuario</Label>
                    <Input id="nombreUsuario" {...registerProfile("nombreUsuario")} />
                    {profileFormState.errors.nombreUsuario && (
                      <p className="text-sm text-destructive">
                        {profileFormState.errors.nombreUsuario.message}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={updateProfileMutation.isPending}>
                      {updateProfileMutation.isPending ? "Guardando..." : "Guardar"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditingProfile(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Cambiar Contraseña */}
          <Card>
            <CardHeader>
              <CardTitle>Seguridad</CardTitle>
            </CardHeader>
            <CardContent>
              {!isChangingPassword ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Cambiá tu contraseña para mantener tu cuenta segura
                  </p>
                  <Button onClick={() => setIsChangingPassword(true)}>
                    Cambiar contraseña
                  </Button>
                </div>
              ) : (
                <form onSubmit={handlePasswordSubmit(handlePasswordChange)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contraseñaActual">Contraseña actual</Label>
                    <Input id="contraseñaActual" type="password" {...registerPassword("contraseñaActual")} />
                    {passwordFormState.errors.contraseñaActual && (
                      <p className="text-sm text-destructive">
                        {passwordFormState.errors.contraseñaActual.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nuevaContraseña">Nueva contraseña</Label>
                    <Input id="nuevaContraseña" type="password" {...registerPassword("nuevaContraseña")} />
                    {passwordFormState.errors.nuevaContraseña && (
                      <p className="text-sm text-destructive">
                        {passwordFormState.errors.nuevaContraseña.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmarContraseña">Confirmar nueva contraseña</Label>
                    <Input id="confirmarContraseña" type="password" {...registerPassword("confirmarContraseña")} />
                    {passwordFormState.errors.confirmarContraseña && (
                      <p className="text-sm text-destructive">
                        {passwordFormState.errors.confirmarContraseña.message}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={changePasswordMutation.isPending}>
                      {changePasswordMutation.isPending ? "Cambiando..." : "Cambiar contraseña"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsChangingPassword(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Mis Clasificados */}
        <Card>
          <CardHeader>
            <CardTitle>Mis Clasificados ({myClassifieds.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {classifiedsLoading ? (
              <p className="text-center py-4">Cargando clasificados...</p>
            ) : myClassifieds.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No tenés clasificados publicados
              </p>
            ) : (
              <div className="space-y-4">
                {myClassifieds.map((classified) => (
                  <div
                    key={classified.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{classified.nombre}</h3>
                      <p className="text-sm text-muted-foreground">
                        {classified.descripcion}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          {classified.categoriaNombre}
                        </Badge>
                        <Badge 
                          variant={
                            classified.estado === 'ACTIVO' ? 'default' : 
                            classified.estado === 'VENDIDO' ? 'secondary' : 'outline'
                          }
                        >
                          {ClassifiedsService.getStatusLabel(classified.estado)}
                        </Badge>
                        <span className="text-sm font-medium">
                          {ClassifiedsService.formatPrice(classified.precioDecimal)}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        Editar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}