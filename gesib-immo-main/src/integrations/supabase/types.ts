export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      leads: {
        Row: {
          created_at: string | null
          email: string
          id: string
          lead_type: string | null
          message: string
          name: string
          phone: string
          property_id: string | null
          service: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          lead_type?: string | null
          message: string
          name: string
          phone: string
          property_id?: string | null
          service: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          lead_type?: string | null
          message?: string
          name?: string
          phone?: string
          property_id?: string | null
          service?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          additional_data: Json | null
          created_at: string | null
          id: string
          page_name: string
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        Insert: {
          additional_data?: Json | null
          created_at?: string | null
          id?: string
          page_name: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          additional_data?: Json | null
          created_at?: string | null
          id?: string
          page_name?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      portfolios: {
        Row: {
          client_name: string | null
          created_at: string | null
          created_by: string | null
          description: string
          featured: boolean | null
          id: string
          images: string[] | null
          location: string | null
          project_date: string | null
          service_category: string
          status: string | null
          title: string
          updated_at: string | null
          videos: string[] | null
        }
        Insert: {
          client_name?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          featured?: boolean | null
          id?: string
          images?: string[] | null
          location?: string | null
          project_date?: string | null
          service_category: string
          status?: string | null
          title: string
          updated_at?: string | null
          videos?: string[] | null
        }
        Update: {
          client_name?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          featured?: boolean | null
          id?: string
          images?: string[] | null
          location?: string | null
          project_date?: string | null
          service_category?: string
          status?: string | null
          title?: string
          updated_at?: string | null
          videos?: string[] | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          full_name: string
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          contact_clicks: number | null
          conversion_rate: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          images: string[] | null
          last_viewed_at: string | null
          location: string
          price: number
          property_type: string
          rooms: number
          status: string | null
          surface: number
          title: string
          type: string
          unique_visitors: number | null
          updated_at: string | null
          view_count: number | null
          whatsapp_clicks: number | null
        }
        Insert: {
          contact_clicks?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          last_viewed_at?: string | null
          location: string
          price: number
          property_type: string
          rooms: number
          status?: string | null
          surface: number
          title: string
          type: string
          unique_visitors?: number | null
          updated_at?: string | null
          view_count?: number | null
          whatsapp_clicks?: number | null
        }
        Update: {
          contact_clicks?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          last_viewed_at?: string | null
          location?: string
          price?: number
          property_type?: string
          rooms?: number
          status?: string | null
          surface?: number
          title?: string
          type?: string
          unique_visitors?: number | null
          updated_at?: string | null
          view_count?: number | null
          whatsapp_clicks?: number | null
        }
        Relationships: []
      }
      property_interactions: {
        Row: {
          created_at: string | null
          id: string
          interaction_type: string
          ip_address: unknown
          property_id: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          interaction_type: string
          ip_address?: unknown
          property_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          interaction_type?: string
          ip_address?: unknown
          property_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_interactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          category: string
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string | null
          created_by: string | null
          description: string
          features: string[] | null
          gradient: string | null
          id: string
          image: string | null
          name: string
          price: string
          status: string | null
          subtitle: string | null
          updated_at: string | null
          videos: string[] | null
          whatsapp_message: string | null
        }
        Insert: {
          category: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          features?: string[] | null
          gradient?: string | null
          id?: string
          image?: string | null
          name: string
          price: string
          status?: string | null
          subtitle?: string | null
          updated_at?: string | null
          videos?: string[] | null
          whatsapp_message?: string | null
        }
        Update: {
          category?: string
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          features?: string[] | null
          gradient?: string | null
          id?: string
          image?: string | null
          name?: string
          price?: string
          status?: string | null
          subtitle?: string | null
          updated_at?: string | null
          videos?: string[] | null
          whatsapp_message?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          company_address: string | null
          company_description: string | null
          company_email: string | null
          company_name: string | null
          company_ninea: string | null
          company_phone: string | null
          company_rccm: string | null
          id: string
          updated_at: string | null
          updated_by: string | null
          whatsapp_phone: string | null
        }
        Insert: {
          company_address?: string | null
          company_description?: string | null
          company_email?: string | null
          company_name?: string | null
          company_ninea?: string | null
          company_phone?: string | null
          company_rccm?: string | null
          id?: string
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_phone?: string | null
        }
        Update: {
          company_address?: string | null
          company_description?: string | null
          company_email?: string | null
          company_name?: string | null
          company_ninea?: string | null
          company_phone?: string | null
          company_rccm?: string | null
          id?: string
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_phone?: string | null
        }
        Relationships: []
      }
      unique_views: {
        Row: {
          created_at: string | null
          id: string
          property_id: string | null
          session_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          property_id?: string | null
          session_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          property_id?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unique_views_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string | null
          id: string
          ip_address: unknown
          referrer: string | null
          session_id: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          referrer?: string | null
          session_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string
          color: string | null
          condition: string | null
          contact_clicks: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          features: string[] | null
          fuel_type: string | null
          id: string
          images: string[] | null
          mileage: number | null
          model: string
          price: number
          status: string | null
          title: string
          transmission: string | null
          updated_at: string | null
          view_count: number | null
          whatsapp_clicks: number | null
          year: number
        }
        Insert: {
          brand: string
          color?: string | null
          condition?: string | null
          contact_clicks?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          features?: string[] | null
          fuel_type?: string | null
          id?: string
          images?: string[] | null
          mileage?: number | null
          model: string
          price: number
          status?: string | null
          title: string
          transmission?: string | null
          updated_at?: string | null
          view_count?: number | null
          whatsapp_clicks?: number | null
          year: number
        }
        Update: {
          brand?: string
          color?: string | null
          condition?: string | null
          contact_clicks?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          features?: string[] | null
          fuel_type?: string | null
          id?: string
          images?: string[] | null
          mileage?: number | null
          model?: string
          price?: number
          status?: string | null
          title?: string
          transmission?: string | null
          updated_at?: string | null
          view_count?: number | null
          whatsapp_clicks?: number | null
          year?: number
        }
        Relationships: []
      }
      visitor_logs: {
        Row: {
          additional_data: Json | null
          browser: string | null
          city: string | null
          country: string | null
          created_at: string | null
          device_type: string | null
          id: string
          interaction_type: string | null
          ip_address: unknown
          language: string | null
          os: string | null
          page_name: string
          page_url: string | null
          property_id: string | null
          referrer: string | null
          screen_resolution: string | null
          session_id: string
          timezone: string | null
          updated_at: string | null
          user_agent: string | null
        }
        Insert: {
          additional_data?: Json | null
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          interaction_type?: string | null
          ip_address?: unknown
          language?: string | null
          os?: string | null
          page_name: string
          page_url?: string | null
          property_id?: string | null
          referrer?: string | null
          screen_resolution?: string | null
          session_id: string
          timezone?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          additional_data?: Json | null
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          interaction_type?: string | null
          ip_address?: unknown
          language?: string | null
          os?: string | null
          page_name?: string
          page_url?: string | null
          property_id?: string | null
          referrer?: string | null
          screen_resolution?: string | null
          session_id?: string
          timezone?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visitor_logs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_conversion_rate: {
        Args: { property_uuid: string }
        Returns: number
      }
      cleanup_old_data: { Args: never; Returns: Json }
      cleanup_old_logs: { Args: never; Returns: number }
      create_admin_profile: {
        Args: { user_email: string; user_full_name: string; user_role?: string }
        Returns: Json
      }
      create_admin_user: {
        Args: {
          email_param: string
          full_name_param: string
          password_param: string
          role_param?: string
        }
        Returns: Json
      }
      delete_auth_user: { Args: { user_id_param: string }; Returns: Json }
      delete_user_profile: { Args: { user_id_param: string }; Returns: Json }
      export_data: { Args: { data_type: string }; Returns: Json }
      get_admin_dashboard: { Args: never; Returns: Json }
      get_deleted_users: { Args: never; Returns: Json }
      get_global_analytics: { Args: never; Returns: Json }
      get_performance_stats: { Args: never; Returns: Json }
      get_property_analytics: { Args: { property_uuid: string }; Returns: Json }
      get_property_visitor_stats: {
        Args: { property_uuid: string }
        Returns: {
          contact_clicks: number
          daily_views: Json
          property_id: string
          top_countries: Json
          top_devices: Json
          total_views: number
          unique_visitors: number
          whatsapp_clicks: number
        }[]
      }
      get_recent_leads: { Args: { limit_count?: number }; Returns: Json }
      get_top_properties: { Args: { limit_count?: number }; Returns: Json }
      get_visitor_stats: {
        Args: { end_date?: string; start_date?: string }
        Returns: {
          top_countries: Json
          top_devices: Json
          top_pages: Json
          total_contact_clicks: number
          total_page_views: number
          total_property_views: number
          total_visitors: number
          total_whatsapp_clicks: number
          unique_visitors: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_property_counter: {
        Args: { counter_type: string; property_uuid: string }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      manage_admin_users: {
        Args: {
          action_type: string
          user_email?: string
          user_full_name?: string
          user_id_param?: string
          user_password?: string
          user_role?: string
        }
        Returns: Json
      }
      manage_company_settings: {
        Args: {
          company_address_param?: string
          company_description_param?: string
          company_email_param?: string
          company_name_param?: string
          company_ninea_param?: string
          company_phone_param?: string
          company_rccm_param?: string
        }
        Returns: Json
      }
      reactivate_user_profile: {
        Args: {
          new_email: string
          new_full_name: string
          user_id_param: string
        }
        Returns: Json
      }
      search_properties: {
        Args: {
          limit_count?: number
          location_filter?: string
          max_price?: number
          max_surface?: number
          min_price?: number
          min_surface?: number
          offset_count?: number
          property_type_filter?: string
          search_term?: string
          type_filter?: string
        }
        Returns: Json
      }
      track_unique_view: {
        Args: { property_uuid: string; session_id_param: string }
        Returns: boolean
      }
      update_property_counters: { Args: never; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
