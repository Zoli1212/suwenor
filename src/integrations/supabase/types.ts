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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      changes: {
        Row: {
          change_date: string
          created_at: string
          customer_name: string
          description: string
          id: string
          impact: string[]
          severity: string
          source: string
          status: string
          title: string
          updated_at: string
          vehicle: string
        }
        Insert: {
          change_date?: string
          created_at?: string
          customer_name?: string
          description?: string
          id?: string
          impact?: string[]
          severity?: string
          source?: string
          status?: string
          title: string
          updated_at?: string
          vehicle?: string
        }
        Update: {
          change_date?: string
          created_at?: string
          customer_name?: string
          description?: string
          id?: string
          impact?: string[]
          severity?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
          vehicle?: string
        }
        Relationships: []
      }
      contracts: {
        Row: {
          advance: number
          advance_status: string
          amount: number
          contract_date: string
          contract_number: string
          created_at: string
          customer_name: string
          id: string
          status: string
          updated_at: string
          vehicle: string
        }
        Insert: {
          advance?: number
          advance_status?: string
          amount?: number
          contract_date?: string
          contract_number: string
          created_at?: string
          customer_name: string
          id?: string
          status?: string
          updated_at?: string
          vehicle: string
        }
        Update: {
          advance?: number
          advance_status?: string
          amount?: number
          contract_date?: string
          contract_number?: string
          created_at?: string
          customer_name?: string
          id?: string
          status?: string
          updated_at?: string
          vehicle?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          deals: number
          email: string
          id: string
          last_contact: string | null
          name: string
          phone: string
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deals?: number
          email?: string
          id?: string
          last_contact?: string | null
          name: string
          phone?: string
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deals?: number
          email?: string
          id?: string
          last_contact?: string | null
          name?: string
          phone?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      inspection_damages: {
        Row: {
          created_at: string
          description: string
          id: string
          inspection_id: string
          photos: string[] | null
          severity: string
          zone: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          inspection_id: string
          photos?: string[] | null
          severity?: string
          zone: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          inspection_id?: string
          photos?: string[] | null
          severity?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_damages_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      inspections: {
        Row: {
          accessories: Json | null
          battery_level: number | null
          created_at: string
          customer_name: string
          fuel_level: number | null
          gas_level: number | null
          id: string
          inspection_date: string
          km_reading: number | null
          linked_inspection_id: string | null
          notes: string | null
          signature_data: string | null
          status: string
          tire_pressure: Json | null
          type: string
          updated_at: string
          vehicle_name: string
          vehicle_plate: string
          water_level: number | null
        }
        Insert: {
          accessories?: Json | null
          battery_level?: number | null
          created_at?: string
          customer_name: string
          fuel_level?: number | null
          gas_level?: number | null
          id?: string
          inspection_date?: string
          km_reading?: number | null
          linked_inspection_id?: string | null
          notes?: string | null
          signature_data?: string | null
          status?: string
          tire_pressure?: Json | null
          type?: string
          updated_at?: string
          vehicle_name: string
          vehicle_plate?: string
          water_level?: number | null
        }
        Update: {
          accessories?: Json | null
          battery_level?: number | null
          created_at?: string
          customer_name?: string
          fuel_level?: number | null
          gas_level?: number | null
          id?: string
          inspection_date?: string
          km_reading?: number | null
          linked_inspection_id?: string | null
          notes?: string | null
          signature_data?: string | null
          status?: string
          tire_pressure?: Json | null
          type?: string
          updated_at?: string
          vehicle_name?: string
          vehicle_plate?: string
          water_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inspections_linked_inspection_id_fkey"
            columns: ["linked_inspection_id"]
            isOneToOne: false
            referencedRelation: "inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          created_at: string
          customer_name: string
          id: string
          margin_percent: number
          quote_date: string
          quote_number: string
          status: string
          total_amount: number
          updated_at: string
          vehicle: string
          version: number
        }
        Insert: {
          created_at?: string
          customer_name: string
          id?: string
          margin_percent?: number
          quote_date?: string
          quote_number: string
          status?: string
          total_amount?: number
          updated_at?: string
          vehicle: string
          version?: number
        }
        Update: {
          created_at?: string
          customer_name?: string
          id?: string
          margin_percent?: number
          quote_date?: string
          quote_number?: string
          status?: string
          total_amount?: number
          updated_at?: string
          vehicle?: string
          version?: number
        }
        Relationships: []
      }
      work_orders: {
        Row: {
          assignee: string
          created_at: string
          customer_name: string
          deadline: string | null
          id: string
          order_number: string
          status: string
          tasks: Json
          type: string
          updated_at: string
          vehicle: string
        }
        Insert: {
          assignee?: string
          created_at?: string
          customer_name: string
          deadline?: string | null
          id?: string
          order_number: string
          status?: string
          tasks?: Json
          type: string
          updated_at?: string
          vehicle: string
        }
        Update: {
          assignee?: string
          created_at?: string
          customer_name?: string
          deadline?: string | null
          id?: string
          order_number?: string
          status?: string
          tasks?: Json
          type?: string
          updated_at?: string
          vehicle?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
