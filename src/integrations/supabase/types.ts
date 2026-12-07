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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          category: string | null
          content_html: string
          created_at: string
          excerpt: string | null
          id: string
          image_url: string | null
          is_published: boolean | null
          products: Json | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content_html: string
          created_at?: string
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          products?: Json | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content_html?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          products?: Json | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      checkout_errors: {
        Row: {
          amount_cents: number | null
          created_at: string
          customer_email: string | null
          error_code: string | null
          error_message: string | null
          id: string
          metadata: Json | null
          product_slug: string | null
          stage: string
          stripe_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          created_at?: string
          customer_email?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          product_slug?: string | null
          stage: string
          stripe_session_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          customer_email?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          product_slug?: string | null
          stage?: string
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      digital_products: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          is_free: boolean | null
          pdf_path: string | null
          price: number | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_free?: boolean | null
          pdf_path?: string | null
          price?: number | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_free?: boolean | null
          pdf_path?: string | null
          price?: number | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      episodes: {
        Row: {
          apple_url: string | null
          created_at: string
          day_theme: string | null
          description: string | null
          episode_code: string
          has_cc: boolean | null
          has_transcript: boolean | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          publish_date: string | null
          quote_author: string | null
          quote_text: string | null
          spotify_url: string | null
          story_html: string | null
          takeaways: Json | null
          thumbnail_url: string | null
          title: string
          transcript_html: string | null
          type: string
          updated_at: string
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          apple_url?: string | null
          created_at?: string
          day_theme?: string | null
          description?: string | null
          episode_code: string
          has_cc?: boolean | null
          has_transcript?: boolean | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          publish_date?: string | null
          quote_author?: string | null
          quote_text?: string | null
          spotify_url?: string | null
          story_html?: string | null
          takeaways?: Json | null
          thumbnail_url?: string | null
          title: string
          transcript_html?: string | null
          type?: string
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          apple_url?: string | null
          created_at?: string
          day_theme?: string | null
          description?: string | null
          episode_code?: string
          has_cc?: boolean | null
          has_transcript?: boolean | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          publish_date?: string | null
          quote_author?: string | null
          quote_text?: string | null
          spotify_url?: string | null
          story_html?: string | null
          takeaways?: Json | null
          thumbnail_url?: string | null
          title?: string
          transcript_html?: string | null
          type?: string
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      lead_captures: {
        Row: {
          created_at: string
          email: string
          id: string
          lead_magnet: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          lead_magnet?: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          lead_magnet?: string
          name?: string
        }
        Relationships: []
      }
      pending_lead_confirmations: {
        Row: {
          confirmed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          lead_magnet: string
          name: string
          newsletter_consent_at: string | null
          newsletter_opt_in: boolean
          source_path: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          lead_magnet?: string
          name: string
          newsletter_consent_at?: string | null
          newsletter_opt_in?: boolean
          source_path?: string | null
          token: string
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          lead_magnet?: string
          name?: string
          newsletter_consent_at?: string | null
          newsletter_opt_in?: boolean
          source_path?: string | null
          token?: string
        }
        Relationships: []
      }
      pinterest_tokens: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string | null
          id: string
          refresh_token: string | null
          scope: string | null
          token_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      product_redirects: {
        Row: {
          amazon_url: string
          click_count: number
          created_at: string
          id: string
          is_active: boolean
          product_name: string
          search_fallback_url: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amazon_url: string
          click_count?: number
          created_at?: string
          id?: string
          is_active?: boolean
          product_name: string
          search_fallback_url?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          amazon_url?: string
          click_count?: number
          created_at?: string
          id?: string
          is_active?: boolean
          product_name?: string
          search_fallback_url?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      products_public: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          is_free: boolean | null
          price: number | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id: string
          is_free?: boolean | null
          price?: number | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_free?: boolean | null
          price?: number | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          customer_email: string
          id: string
          product_id: string
          purchased_at: string
          stripe_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          customer_email: string
          id?: string
          product_id: string
          purchased_at?: string
          stripe_session_id?: string | null
          user_id: string
        }
        Update: {
          customer_email?: string
          id?: string
          product_id?: string
          purchased_at?: string
          stripe_session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "digital_products"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_products: {
        Row: {
          affiliate_link: string
          badge: string | null
          category: string | null
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          image_url: string | null
          is_active: boolean
          price: string | null
          rating: number | null
          source_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          affiliate_link: string
          badge?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          price?: string | null
          rating?: number | null
          source_url?: string | null
          title: string
        }
        Update: {
          affiliate_link?: string
          badge?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          price?: string | null
          rating?: number | null
          source_url?: string | null
          title?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          consent: boolean
          consent_text: string | null
          email: string
          freebie: string | null
          id: string
          name: string | null
          signup_date: string
          source_page: string | null
          subscribe_clicked: boolean
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          consent_text?: string | null
          email: string
          freebie?: string | null
          id?: string
          name?: string | null
          signup_date?: string
          source_page?: string | null
          subscribe_clicked?: boolean
        }
        Update: {
          consent?: boolean
          consent_text?: string | null
          email?: string
          freebie?: string | null
          id?: string
          name?: string | null
          signup_date?: string
          source_page?: string | null
          subscribe_clicked?: boolean
        }
        Relationships: []
      }
      support_conversations: {
        Row: {
          created_at: string
          id: string
          status: string
          updated_at: string
          visitor_email: string | null
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          visitor_email?: string | null
          visitor_token: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          visitor_email?: string | null
          visitor_token?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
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
      weekly_tech_specs: {
        Row: {
          blog_post_ids: string[] | null
          created_at: string
          generated_at: string
          html_content: string
          id: string
          plain_text: string | null
          recipients_count: number | null
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blog_post_ids?: string[] | null
          created_at?: string
          generated_at?: string
          html_content: string
          id?: string
          plain_text?: string | null
          recipients_count?: number | null
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          blog_post_ids?: string[] | null
          created_at?: string
          generated_at?: string
          html_content?: string
          id?: string
          plain_text?: string | null
          recipients_count?: number | null
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      my_purchases: {
        Row: {
          id: string | null
          product_id: string | null
          purchased_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          product_id?: string | null
          purchased_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string | null
          product_id?: string | null
          purchased_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "digital_products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_redirect_clicks: {
        Args: { redirect_slug: string }
        Returns: undefined
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
