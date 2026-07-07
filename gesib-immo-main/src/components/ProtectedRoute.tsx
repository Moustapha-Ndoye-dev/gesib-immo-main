import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Loader from '@/components/ui/loader';

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkAdminRole = async () => {
      console.log('[ProtectedRoute] start role check', { user });
      if (!user) {
        if (mounted) setCheckingRole(false);
        console.log('[ProtectedRoute] no user, stop checking');
        return;
      }

      try {
        const { data, error } = await supabase.rpc('is_admin');
        console.log('[ProtectedRoute] is_admin response', { data, error });
        if (error) {
          console.error('Error calling is_admin:', error);
          throw error;
        }
        if (mounted) setIsAdmin(data);
      } catch (error) {
        console.error('Error checking admin role:', error);
        if (mounted) setIsAdmin(false);
      } finally {
        if (mounted) setCheckingRole(false);
        console.log('[ProtectedRoute] finished role check');
      }
    };

    checkAdminRole();

    return () => {
      mounted = false;
    };
  }, [user]);

  console.log('[ProtectedRoute] render', { user, loading, isAdmin, checkingRole });

  if (loading || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader variant="logo" size="lg" text="Vérification de l'authentification..." />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/secure200-login" replace />;
  }

  return <Outlet />;
}