import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, Eye, TrendingUp, BarChart3, Calendar, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import Loader from '@/components/ui/loader';

export function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProperties: 0,
    availableProperties: 0,
    totalLeads: 0,
    newLeads: 0,
    totalViews: 0,
    totalUniqueVisitors: 0,
    totalContactClicks: 0,
    totalWhatsappClicks: 0,
    averageConversionRate: 0,
    mostViewedProperty: null as any,
    mostContactedProperty: null as any,
    recentPageViews: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
    
    // Rafraîchissement automatique toutes les 30 secondes
    const interval = setInterval(() => {
      fetchStats(true); // true pour indiquer que c'est un rafraîchissement automatique
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchStats = async (isAutoRefresh = false) => {
    try {
      if (isAutoRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      // Récupérer les statistiques des biens
      const { data: properties, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .order('view_count', { ascending: false });

      // Récupérer les statistiques des leads
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select('*');

      // Récupérer les vues de pages récentes
      const { data: pageViews, error: pageViewsError } = await supabase
        .from('page_views')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      // Récupérer les données depuis visitor_logs
      let totalViewsFromLogs = 0;
      let uniqueVisitorsData: any[] = [];
      let contactClicksFromLogs = 0;
      let whatsappClicksFromLogs = 0;
      let propertyStatsData: any[] = [];
      let visitorLogsError: any = null;
      let uniqueVisitorsError: any = null;
      let clicksError: any = null;

      try {
        // Récupérer le nombre total de vues
        const { count, error } = await supabase
          .from('visitor_logs')
          .select('*', { count: 'exact', head: true })
          .eq('interaction_type', 'page_view');
        
        totalViewsFromLogs = count || 0;
        visitorLogsError = error;

        // Récupérer le nombre de visiteurs uniques
        const { data, error: uniqueError } = await supabase
          .from('visitor_logs')
          .select('session_id')
          .eq('interaction_type', 'page_view');
        
        uniqueVisitorsData = data || [];
        uniqueVisitorsError = uniqueError;

        // Récupérer les clics contact
        const { count: contactCount, error: contactError } = await supabase
          .from('visitor_logs')
          .select('*', { count: 'exact', head: true })
          .eq('interaction_type', 'contact_click');
        
        contactClicksFromLogs = contactCount || 0;

        // Récupérer les clics WhatsApp
        const { count: whatsappCount, error: whatsappError } = await supabase
          .from('visitor_logs')
          .select('*', { count: 'exact', head: true })
          .eq('interaction_type', 'whatsapp_click');
        
        whatsappClicksFromLogs = whatsappCount || 0;

        if (contactError || whatsappError) {
          clicksError = contactError || whatsappError;
        }

        // Récupérer les statistiques des propriétés depuis visitor_logs
        const { data: propertyStats, error: propertyStatsError } = await supabase
          .from('visitor_logs')
          .select('property_id, interaction_type, page_name')
          .not('property_id', 'is', null);

        propertyStatsData = propertyStats || [];

        if (propertyStatsError) {
          console.warn('⚠️ Erreur lors du chargement des stats des propriétés:', propertyStatsError);
        }
      } catch (error) {
        console.warn('⚠️ Erreur lors de l\'accès à visitor_logs, utilisation du fallback:', error);
        visitorLogsError = error;
      }

      if (propertiesError) {
        console.error('Erreur lors du chargement des biens:', propertiesError);
      }

      if (leadsError) {
        console.error('Erreur lors du chargement des leads:', leadsError);
      }

      if (pageViewsError) {
        console.error('Erreur lors du chargement des vues de pages:', pageViewsError);
      }

      if (visitorLogsError) {
        console.error('Erreur lors du chargement des logs de visiteurs:', visitorLogsError);
      }

      if (uniqueVisitorsError) {
        console.error('Erreur lors du chargement des visiteurs uniques:', uniqueVisitorsError);
      }

      if (clicksError) {
        console.error('Erreur lors du chargement des clics:', clicksError);
      }

      const totalProperties = properties?.length || 0;
      const availableProperties = properties?.filter(p => p.status === 'disponible').length || 0;
      const totalLeads = leads?.length || 0;
      const newLeads = leads?.filter(l => l.status === 'nouveau').length || 0;

      // Calculer les statistiques d'engagement
      // Utiliser le count de visitor_logs si disponible, sinon fallback sur les propriétés
      let totalViews = 0;
      let totalUniqueVisitors = 0;

      if (visitorLogsError || totalViewsFromLogs === 0) {
        // Fallback: utiliser les données des propriétés
        totalViews = properties?.reduce((sum, p) => sum + (p.view_count || 0), 0) || 0;
        totalUniqueVisitors = properties?.reduce((sum, p) => sum + (p.unique_visitors || 0), 0) || 0;
      } else {
        // Utiliser les données de visitor_logs
        totalViews = totalViewsFromLogs;
        const uniqueSessionIds = new Set(uniqueVisitorsData?.map(v => v.session_id) || []);
        totalUniqueVisitors = uniqueSessionIds.size;
      }
      
      // Calculer les clics en utilisant visitor_logs si disponible, sinon fallback sur les propriétés
      let totalContactClicks = 0;
      let totalWhatsappClicks = 0;

      if (clicksError || (contactClicksFromLogs === 0 && whatsappClicksFromLogs === 0)) {
        // Fallback: utiliser les données des propriétés
        totalContactClicks = properties?.reduce((sum, p) => sum + (p.contact_clicks || 0), 0) || 0;
        totalWhatsappClicks = properties?.reduce((sum, p) => sum + (p.whatsapp_clicks || 0), 0) || 0;
      } else {
        // Utiliser les données de visitor_logs
        totalContactClicks = contactClicksFromLogs;
        totalWhatsappClicks = whatsappClicksFromLogs;
      }

      // Calculer le taux de conversion moyen
      const totalClicks = totalContactClicks + totalWhatsappClicks;
      const averageConversionRate = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;

      // Calculer les statistiques des propriétés depuis visitor_logs
      let mostViewedProperty = null;
      let mostContactedProperty = null;

      if (propertyStatsData && propertyStatsData.length > 0) {
        // Grouper les données par propriété
        const propertyStats = propertyStatsData.reduce((acc: any, log: any) => {
          const propertyId = log.property_id;
          if (!acc[propertyId]) {
            acc[propertyId] = {
              property_id: propertyId,
              property_views: 0,
              contact_clicks: 0,
              whatsapp_clicks: 0,
              total_clicks: 0
            };
          }
          
          if (log.interaction_type === 'property_view') {
            acc[propertyId].property_views++;
          } else if (log.interaction_type === 'contact_click') {
            acc[propertyId].contact_clicks++;
            acc[propertyId].total_clicks++;
          } else if (log.interaction_type === 'whatsapp_click') {
            acc[propertyId].whatsapp_clicks++;
            acc[propertyId].total_clicks++;
          }
          
          return acc;
        }, {});

        // Trouver le bien le plus vu
        const mostViewed = Object.values(propertyStats).sort((a: any, b: any) => b.property_views - a.property_views)[0] as any;
        if (mostViewed && mostViewed.property_views > 0) {
          const property = properties?.find(p => p.id === mostViewed.property_id);
          if (property) {
            mostViewedProperty = {
              ...property,
              property_views: mostViewed.property_views,
              contact_clicks: mostViewed.contact_clicks,
              whatsapp_clicks: mostViewed.whatsapp_clicks,
              conversion_rate: mostViewed.property_views > 0 ? (mostViewed.total_clicks / mostViewed.property_views) * 100 : 0
            };
          }
        }

        // Trouver le bien le plus contacté
        const mostContacted = Object.values(propertyStats).sort((a: any, b: any) => b.total_clicks - a.total_clicks)[0] as any;
        if (mostContacted && mostContacted.total_clicks > 0) {
          const property = properties?.find(p => p.id === mostContacted.property_id);
          if (property) {
            mostContactedProperty = {
              ...property,
              property_views: mostContacted.property_views,
              contact_clicks: mostContacted.contact_clicks,
              whatsapp_clicks: mostContacted.whatsapp_clicks,
              conversion_rate: mostContacted.property_views > 0 ? (mostContacted.total_clicks / mostContacted.property_views) * 100 : 0
            };
          }

        }
      }

      // Fallback sur les données des propriétés si pas de données visitor_logs
      if (!mostViewedProperty && properties && properties.length > 0) {
        mostViewedProperty = properties[0];
      }
      if (!mostContactedProperty && properties && properties.length > 0) {
        const sortedByContact = [...properties].sort((a, b) => (b.contact_clicks || 0) - (a.contact_clicks || 0));
        mostContactedProperty = sortedByContact[0];
      }

      setStats({
        totalProperties,
        availableProperties,
        totalLeads,
        newLeads,
        totalViews,
        totalUniqueVisitors,
        totalContactClicks,
        totalWhatsappClicks,
        averageConversionRate,
        mostViewedProperty,
        mostContactedProperty,
        recentPageViews: pageViews || [],
      });
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader variant="logo" size="lg" text="Chargement du dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold">Dashboard GESIB</h1>
        <p className="text-muted-foreground">Vue d'ensemble de votre activité</p>
        </div>
        <button
          onClick={() => fetchStats()}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Biens</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              {stats.availableProperties} disponibles
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nouveaux Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newLeads}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalLeads} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vues Total</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalViews}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalUniqueVisitors} visiteurs uniques
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux Conversion</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageConversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {(stats.totalContactClicks + stats.totalWhatsappClicks)} clics total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics d'Engagement */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Analytics d'Engagement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm">Clics Contact</span>
              <span className="font-semibold">{stats.totalContactClicks}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Clics WhatsApp</span>
              <span className="font-semibold">{stats.totalWhatsappClicks}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Visiteurs Uniques</span>
              <span className="font-semibold">{stats.totalUniqueVisitors}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Taux de Conversion</span>
              <span className="font-semibold">{stats.averageConversionRate.toFixed(1)}%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Pages Récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.recentPageViews.slice(0, 5).map((view, index) => (
                <div key={`${view.page_name}-${view.created_at}-${index}`} className="flex justify-between items-center text-sm">
                  <span className="truncate">{view.page_name}</span>
                  <span className="text-muted-foreground">
                    {new Date(view.created_at).toLocaleTimeString('fr-FR', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
              ))}
              {stats.recentPageViews.length === 0 && (
                <p className="text-sm text-muted-foreground">Aucune vue récente</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Biens Populaires */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Bien le Plus Vu</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.mostViewedProperty ? (
              <div className="space-y-2">
                <h4 className="font-semibold">{stats.mostViewedProperty.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {stats.mostViewedProperty.property_views || stats.mostViewedProperty.view_count || 0} vues • {stats.mostViewedProperty.unique_visitors || 0} visiteurs uniques
                </p>
                <p className="text-sm text-muted-foreground">
                  Taux de conversion: {(stats.mostViewedProperty.conversion_rate || 0).toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">
                  {stats.mostViewedProperty.contact_clicks || 0} clics contact • {stats.mostViewedProperty.whatsapp_clicks || 0} clics WhatsApp
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun bien vu pour le moment</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bien le Plus Contacté</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.mostContactedProperty ? (
              <div className="space-y-2">
                <h4 className="font-semibold">{stats.mostContactedProperty.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {stats.mostContactedProperty.contact_clicks || 0} clics contact • {stats.mostContactedProperty.whatsapp_clicks || 0} clics WhatsApp
                </p>
                <p className="text-sm text-muted-foreground">
                  {stats.mostContactedProperty.property_views || stats.mostContactedProperty.view_count || 0} vues totales
                </p>
                <p className="text-sm text-muted-foreground">
                  Taux de conversion: {(stats.mostContactedProperty.conversion_rate || 0).toFixed(1)}%
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun contact pour le moment</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              className="gesib-btn-primary"
              onClick={() => navigate('/secure200/properties')}
            >
              Ajouter un bien
            </button>
            <button 
              className="gesib-btn-outline"
              onClick={() => navigate('/secure200/leads')}
            >
              Voir les contacts
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
