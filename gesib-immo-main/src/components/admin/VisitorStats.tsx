import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Users, Eye, MousePointer, Globe, Smartphone, Monitor, Tablet, TrendingUp } from 'lucide-react';

interface VisitorStats {
  total_visitors: number;
  unique_visitors: number;
  total_page_views: number;
  total_property_views: number;
  total_contact_clicks: number;
  total_whatsapp_clicks: number;
  top_pages: Array<{ page: string; views: number }>;
  top_countries: Array<{ country: string; visitors: number }>;
  top_devices: Array<{ device: string; visitors: number }>;
}

export function VisitorStats() {
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // 30 jours par défaut

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const fetchStats = async () => {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(timeRange));
      
      const { data, error } = await supabase.rpc('get_visitor_stats', {
        start_date: startDate.toISOString(),
        end_date: new Date().toISOString()
      });

      if (error) {
        console.error('Erreur lors du chargement des stats:', error);
        return;
      }

      if (data && data.length > 0) {
        setStats(data[0] as VisitorStats);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case 'mobile': return <Smartphone className="w-4 h-4" />;
      case 'tablet': return <Tablet className="w-4 h-4" />;
      case 'desktop': return <Monitor className="w-4 h-4" />;
      default: return <Monitor className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">Aucune donnée disponible</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sélecteur de période */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium">Période :</label>
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-1 border rounded-md text-sm"
        >
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
          <option value="90">90 derniers jours</option>
        </select>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visiteurs uniques</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unique_visitors}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total_visitors} visites totales
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vues de pages</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_page_views}</div>
            <p className="text-xs text-muted-foreground">
              Pages consultées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vues de biens</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_property_views}</div>
            <p className="text-xs text-muted-foreground">
              Biens consultés
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interactions</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.total_contact_clicks + stats.total_whatsapp_clicks}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.total_contact_clicks} appels, {stats.total_whatsapp_clicks} WhatsApp
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Détails */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pages les plus visitées */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pages les plus visitées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.top_pages?.slice(0, 5).map((page, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm truncate">{page.page}</span>
                  <Badge variant="secondary">{page.views}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pays d'origine */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Pays d'origine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.top_countries?.slice(0, 5).map((country, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{country.country}</span>
                  <Badge variant="outline">{country.visitors}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Types d'appareils */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Appareils utilisés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.top_devices?.slice(0, 3).map((device, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getDeviceIcon(device.device)}
                    <span className="text-sm capitalize">{device.device}</span>
                  </div>
                  <Badge variant="secondary">{device.visitors}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

