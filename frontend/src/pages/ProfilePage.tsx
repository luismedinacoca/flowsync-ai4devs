import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { api, ApiError, type User } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function ProfilePage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let active = true;

    api
      .profile(token)
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch(async (err) => {
        if (err instanceof ApiError && err.status === 401) {
          // Token inválido o expirado: cerramos sesión y volvemos al login.
          await logout();
          navigate('/login', { replace: true });
          return;
        }
        if (active) {
          setError(err instanceof ApiError ? err.message : 'No se pudo cargar el perfil.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Mi perfil</CardTitle>
          <CardDescription>Vista protegida — requiere sesión.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {loading && <p className="text-sm text-muted-foreground">Cargando…</p>}
          {error && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {profile && (
            <dl className="flex flex-col gap-3">
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Nombre</dt>
                <dd className="text-sm font-medium">{profile.fullName ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="text-sm font-medium">{profile.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Iniciales</dt>
                <dd className="text-sm font-medium">{profile.initials}</dd>
              </div>
            </dl>
          )}
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            Cerrar sesión
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
