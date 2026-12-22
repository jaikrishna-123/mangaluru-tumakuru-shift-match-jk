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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          created_at: string
          id: string
          job_id: string
          note: string
          status: Database["public"]["Enums"]["app_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          note?: string
          status?: Database["public"]["Enums"]["app_status"]
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          note?: string
          status?: Database["public"]["Enums"]["app_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          name: string
        }
        Update: {
          active?: boolean
          name?: string
        }
        Relationships: []
      }
      cities: {
        Row: {
          active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          name: string
        }
        Update: {
          active?: boolean
          name?: string
        }
        Relationships: []
      }
      employers: {
        Row: {
          about: string
          area: string
          business_name: string
          city: string
          created_at: string
          id: string
          pays_on_time_pct: number
          rating: number
          tags: string[]
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          about?: string
          area?: string
          business_name: string
          city?: string
          created_at?: string
          id: string
          pays_on_time_pct?: number
          rating?: number
          tags?: string[]
          verified?: boolean
        }
        Update: {
          about?: string
          area?: string
          business_name?: string
          city?: string
          created_at?: string
          id?: string
          pays_on_time_pct?: number
          rating?: number
          tags?: string[]
          verified?: boolean
        }
        Relationships: []
      }
      job_alerts: {
        Row: {
          created_at: string
          id: string
          job_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_alerts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_alerts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          area: string
          category: string
          city: string
          created_at: string
          description: string
          employer_id: string
          hours: string
          id: string
          job_date: string
          pay_amount: number
          pay_unit: string
          payment_date: string | null
          safety_notes: string[]
          shift_type: string
          status: Database["public"]["Enums"]["job_status"]
          title: string
          venue_address: string
          women_friendly: boolean
          women_friendly_checked: boolean
          workers_needed: number
        }
        ComputedFields: never
        Insert: {
          area?: string
          category: string
          city: string
          created_at?: string
          description?: string
          employer_id: string
          hours: string
          id?: string
          job_date: string
          pay_amount: number
          pay_unit?: string
          payment_date?: string | null
          safety_notes?: string[]
          shift_type?: string
          status?: Database["public"]["Enums"]["job_status"]
          title: string
          venue_address?: string
          women_friendly?: boolean
          women_friendly_checked?: boolean
          workers_needed?: number
        }
        Update: {
          area?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          employer_id?: string
          hours?: string
          id?: string
          job_date?: string
          pay_amount?: number
          pay_unit?: string
          payment_date?: string | null
          safety_notes?: string[]
          shift_type?: string
          status?: Database["public"]["Enums"]["job_status"]
          title?: string
          venue_address?: string
          women_friendly?: boolean
          women_friendly_checked?: boolean
          workers_needed?: number
        }
        Relationships: [
          {
            foreignKeyName: "jobs_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          availability: string[]
          city: string
          created_at: string
          email: string
          experience: string
          full_name: string
          id: string
          job_alert_categories: string[]
          job_alert_channel: string
          job_alerts_enabled: boolean
          phone: string
          skills: string[]
        }
        ComputedFields: never
        Insert: {
          availability?: string[]
          city?: string
          created_at?: string
          email?: string
          experience?: string
          full_name?: string
          id: string
          job_alert_categories?: string[]
          job_alert_channel?: string
          job_alerts_enabled?: boolean
          phone?: string
          skills?: string[]
        }
        Update: {
          availability?: string[]
          city?: string
          created_at?: string
          email?: string
          experience?: string
          full_name?: string
          id?: string
          job_alert_categories?: string[]
          job_alert_channel?: string
          job_alerts_enabled?: boolean
          phone?: string
          skills?: string[]
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          resolved: boolean
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          resolved?: boolean
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          resolved?: boolean
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          body: string
          created_at: string
          employer_id: string
          id: string
          rating: number
          reviewer_display: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          employer_id: string
          id?: string
          rating?: number
          reviewer_display: string
        }
        Update: {
          body?: string
          created_at?: string
          employer_id?: string
          id?: string
          rating?: number
          reviewer_display?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visits: {
        Row: {
          created_at: string
          id: number
          path: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          path?: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: number
          path?: string
          visitor_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          created_at: string
          email: string
          full_name: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }[]
      }
      admin_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_applicants: {
        Args: { _job_id: string }
        Returns: {
          application_id: string
          availability: string[]
          created_at: string
          display_name: string
          email: string
          experience: string
          phone: string
          skills: string[]
          status: Database["public"]["Enums"]["app_status"]
        }[]
      }
      get_employer_contact: {
        Args: { _job_id: string }
        Returns: {
          email: string
          phone: string
        }[]
      }
      get_venue: { Args: { _job_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      job_matches_interests: {
        Args: {
          available_shifts: string[]
          interested_categories: string[]
          posted_category: string
          posted_city: string
          posted_shift: string
          student_city: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "student" | "employer" | "admin"
      app_status: "pending" | "shortlisted" | "accepted" | "rejected"
      job_status: "open" | "completed" | "flagged" | "removed"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["student", "employer", "admin"],
      app_status: ["pending", "shortlisted", "accepted", "rejected"],
      job_status: ["open", "completed", "flagged", "removed"],
    },
  },
} as const
