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
      appointments: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          doctor_id: string | null
          id: string
          patient_id: string
          starts_at: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          patient_id: string
          starts_at: string
          status?: string
          type?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          patient_id?: string
          starts_at?: string
          type?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          appointment_id: string | null
          created_at: string
          discount_amount: number
          discount_percent: number
          id: string
          insurance_company_id: string | null
          insurance_name: string | null
          original_price: number | null
          paid: boolean
          patient_id: string
          price: number
          service: string
          service_id: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          created_at?: string
          discount_amount?: number
          discount_percent?: number
          id?: string
          insurance_company_id?: string | null
          insurance_name?: string | null
          original_price?: number | null
          paid?: boolean
          patient_id: string
          price?: number
          service: string
          service_id?: string | null
        }
        Update: {
          appointment_id?: string | null
          created_at?: string
          discount_amount?: number
          discount_percent?: number
          id?: string
          insurance_company_id?: string | null
          insurance_name?: string | null
          original_price?: number | null
          paid?: boolean
          patient_id?: string
          price?: number
          service?: string
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bills_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_companies: {
        Row: {
          active: boolean
          created_at: string
          default_discount_percent: number
          id: string
          name_ar: string
          name_en: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          default_discount_percent?: number
          id?: string
          name_ar: string
          name_en?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          default_discount_percent?: number
          id?: string
          name_ar?: string
          name_en?: string
        }
        Relationships: []
      }
      insurance_service_discounts: {
        Row: { company_id: string; discount_percent: number; service_id: string }
        ComputedFields: never
        Insert: { company_id: string; discount_percent: number; service_id: string }
        Update: { company_id?: string; discount_percent?: number; service_id?: string }
        Relationships: []
      }
      patient_insurance: {
        Row: {
          company_id: string
          created_at: string
          id: string
          member_number: string
          patient_id: string
          plan_name: string
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          member_number?: string
          patient_id: string
          plan_name?: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          member_number?: string
          patient_id?: string
          plan_name?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string | null
          handled: boolean
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          handled?: boolean
          id?: string
          message: string
          name: string
          name_en?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          handled?: boolean
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      patient_files: {
        Row: {
          category: string
          created_at: string
          file_name: string
          id: string
          mime_type: string | null
          patient_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          file_name: string
          id?: string
          mime_type?: string | null
          patient_id: string
          size_bytes?: number | null
          storage_path: string
          uploaded_by?: string
        }
        Update: {
          category?: string
          created_at?: string
          file_name?: string
          id?: string
          mime_type?: string | null
          patient_id?: string
          size_bytes?: number | null
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_files_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      doctor_schedules: {
        Row: {
          day: string
          doctor_id: string
          end_time: string
          id: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          day: string
          doctor_id: string
          end_time: string
          id?: string
          start_time: string
        }
        Update: {
          day?: string
          doctor_id?: string
          end_time?: string
          id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "doctor_schedules_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      doctors: {
        Row: {
          cases: number
          created_at: string
          deliveries: number
          id: string
          name: string
          name_en: string | null
          phone: string | null
          specialty: string
          specialty_en: string | null
          surgeries: number
          user_id: string | null
          years: number
        }
        ComputedFields: never
        Insert: {
          cases?: number
          created_at?: string
          deliveries?: number
          id?: string
          name: string
          name_en?: string | null
          phone?: string | null
          specialty?: string
          specialty_en?: string | null
          surgeries?: number
          user_id?: string | null
          years?: number
        }
        Update: {
          cases?: number
          created_at?: string
          deliveries?: number
          id?: string
          name?: string
          name_en?: string | null
          phone?: string | null
          specialty?: string
          specialty_en?: string | null
          surgeries?: number
          user_id?: string | null
          years?: number
        }
        Relationships: []
      }
      nurse_tasks: {
        Row: {
          created_at: string
          done: boolean
          due_at: string
          id: string
          patient_id: string
          task: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          due_at?: string
          id?: string
          patient_id: string
          task: string
        }
        Update: {
          created_at?: string
          done?: boolean
          due_at?: string
          id?: string
          patient_id?: string
          task?: string
        }
        Relationships: [
          {
            foreignKeyName: "nurse_tasks_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      nurses: {
        Row: {
          created_at: string
          id: string
          name: string
          name_en: string | null
          shift: string
          user_id: string | null
          ward: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          name_en?: string | null
          shift?: string
          user_id?: string | null
          ward?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          name_en?: string | null
          shift?: string
          user_id?: string | null
          ward?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          age: number | null
          allergies: string
          blood_type: string | null
          bp: string | null
          created_at: string
          doctor_id: string | null
          history: string
          id: string
          last_visit: string | null
          name: string
          name_en: string | null
          next_visit: string | null
          phone: string | null
          pregnancy_week: number | null
          pulse: number | null
          room: string | null
          status: string
          temp: number | null
          user_id: string | null
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          allergies?: string
          blood_type?: string | null
          bp?: string | null
          created_at?: string
          doctor_id?: string | null
          history?: string
          id?: string
          last_visit?: string | null
          name: string
          name_en?: string | null
          next_visit?: string | null
          phone?: string | null
          pregnancy_week?: number | null
          pulse?: number | null
          room?: string | null
          status?: string
          temp?: number | null
          user_id?: string | null
          weight?: number | null
        }
        Update: {
          age?: number | null
          allergies?: string
          blood_type?: string | null
          bp?: string | null
          created_at?: string
          doctor_id?: string | null
          history?: string
          id?: string
          last_visit?: string | null
          name?: string
          name_en?: string | null
          next_visit?: string | null
          phone?: string | null
          pregnancy_week?: number | null
          pulse?: number | null
          room?: string | null
          status?: string
          temp?: number | null
          user_id?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "patients_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          full_name_en: string | null
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          full_name_en?: string | null
          id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          full_name_en?: string | null
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      services: {
        Row: {
          available: boolean
          id: string
          name: string
          price: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          id?: string
          name: string
          price?: number
          sort_order?: number
        }
        Update: {
          available?: boolean
          id?: string
          name?: string
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      set_user_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "doctor" | "nurse" | "patient"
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
      app_role: ["admin", "doctor", "nurse", "patient"],
    },
  },
} as const
