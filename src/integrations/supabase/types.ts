export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      announcements: {
        Row: {
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          expires_at: string | null;
          id: string;
          image_url: string | null;
          published: boolean;
          published_at: string | null;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          expires_at?: string | null;
          id?: string;
          image_url?: string | null;
          published?: boolean;
          published_at?: string | null;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          expires_at?: string | null;
          id?: string;
          image_url?: string | null;
          published?: boolean;
          published_at?: string | null;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          created_at: string;
          email: string;
          handled: boolean;
          id: string;
          lang: string;
          message: string;
          name: string;
          phone: string;
          subject: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string;
          handled?: boolean;
          id?: string;
          lang?: string;
          message: string;
          name: string;
          phone?: string;
          subject?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          handled?: boolean;
          id?: string;
          lang?: string;
          message?: string;
          name?: string;
          phone?: string;
          subject?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          ends_at: string | null;
          id: string;
          image_url: string | null;
          location: string;
          published: boolean;
          sort_order: number;
          starts_at: string | null;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          ends_at?: string | null;
          id?: string;
          image_url?: string | null;
          location?: string;
          published?: boolean;
          sort_order?: number;
          starts_at?: string | null;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          ends_at?: string | null;
          id?: string;
          image_url?: string | null;
          location?: string;
          published?: boolean;
          sort_order?: number;
          starts_at?: string | null;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gallery_images: {
        Row: {
          album: string;
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          image_url: string | null;
          media_type: string;
          published: boolean;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          album?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          media_type?: string;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          album?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          media_type?: string;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      leaders: {
        Row: {
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          email: string;
          id: string;
          image_url: string | null;
          phone: string;
          published: boolean;
          role_am: string;
          role_en: string;
          role_om: string;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          email?: string;
          id?: string;
          image_url?: string | null;
          phone?: string;
          published?: boolean;
          role_am?: string;
          role_en?: string;
          role_om?: string;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          email?: string;
          id?: string;
          image_url?: string | null;
          phone?: string;
          published?: boolean;
          role_am?: string;
          role_en?: string;
          role_om?: string;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ministries: {
        Row: {
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          image_url: string | null;
          leader_id: string | null;
          published: boolean;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          leader_id?: string | null;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          leader_id?: string | null;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          lang: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          lang?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          lang?: string;
        };
        Relationships: [];
      };
      prayer_requests: {
        Row: {
          created_at: string;
          email: string;
          handled: boolean;
          id: string;
          is_confidential: boolean;
          lang: string;
          message: string;
          name: string;
          phone: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string;
          handled?: boolean;
          id?: string;
          is_confidential?: boolean;
          lang?: string;
          message: string;
          name?: string;
          phone?: string;
          status?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          handled?: boolean;
          id?: string;
          is_confidential?: boolean;
          lang?: string;
          message?: string;
          name?: string;
          phone?: string;
          status?: string;
        };
        Relationships: [];
      };
      sermons: {
        Row: {
          audio_url: string | null;
          bible_reference: string;
          category: string;
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          image_url: string | null;
          published: boolean;
          sermon_date: string | null;
          sort_order: number;
          speaker: string;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
          video_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          audio_url?: string | null;
          bible_reference?: string;
          category?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          published?: boolean;
          sermon_date?: string | null;
          sort_order?: number;
          speaker?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Update: {
          audio_url?: string | null;
          bible_reference?: string;
          category?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          published?: boolean;
          sermon_date?: string | null;
          sort_order?: number;
          speaker?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          key: string;
          kind: string;
          label: string;
          section: string;
          sort_order: number;
          translatable: boolean;
          updated_at: string;
          value_am: string;
          value_en: string;
          value_om: string;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          kind?: string;
          label: string;
          section: string;
          sort_order?: number;
          translatable?: boolean;
          updated_at?: string;
          value_am?: string;
          value_en?: string;
          value_om?: string;
        };
        Update: {
          key?: string;
          kind?: string;
          label?: string;
          section?: string;
          sort_order?: number;
          translatable?: boolean;
          updated_at?: string;
          value_am?: string;
          value_en?: string;
          value_om?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      site_pages: {
        Row: {
          body_am: string;
          body_en: string;
          body_om: string;
          created_at: string;
          id: string;
          published: boolean;
          published_at: string | null;
          slug_am: string;
          slug_en: string;
          slug_om: string;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body_am?: string;
          body_en?: string;
          body_om?: string;
          created_at?: string;
          id?: string;
          published?: boolean;
          published_at?: string | null;
          slug_am?: string;
          slug_en?: string;
          slug_om?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          body_am?: string;
          body_en?: string;
          body_om?: string;
          created_at?: string;
          id?: string;
          published?: boolean;
          published_at?: string | null;
          slug_am?: string;
          slug_en?: string;
          slug_om?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      community_posts: {
        Row: {
          author: string;
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          image_url: string | null;
          posted_date: string | null;
          published: boolean;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          author?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          posted_date?: string | null;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          author?: string;
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          posted_date?: string | null;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      weekly_programs: {
        Row: {
          created_at: string;
          day_of_week: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          image_url: string | null;
          location: string;
          program_time: string;
          published: boolean;
          sort_order: number;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day_of_week?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          location?: string;
          program_time?: string;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          day_of_week?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          image_url?: string | null;
          location?: string;
          program_time?: string;
          published?: boolean;
          sort_order?: number;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      live_sessions: {
        Row: {
          created_at: string;
          description_am: string;
          description_en: string;
          description_om: string;
          id: string;
          is_live: boolean;
          published: boolean;
          scheduled_at: string | null;
          sort_order: number;
          stream_url: string;
          title_am: string;
          title_en: string;
          title_om: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          is_live?: boolean;
          published?: boolean;
          scheduled_at?: string | null;
          sort_order?: number;
          stream_url?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_am?: string;
          description_en?: string;
          description_om?: string;
          id?: string;
          is_live?: boolean;
          published?: boolean;
          scheduled_at?: string | null;
          sort_order?: number;
          stream_url?: string;
          title_am?: string;
          title_en?: string;
          title_om?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      member_events: {
        Row: {
          created_at: string;
          detail: string;
          id: string;
          kind: string;
          user_email: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          detail?: string;
          id?: string;
          kind: string;
          user_email?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          detail?: string;
          id?: string;
          kind?: string;
          user_email?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      post_reactions: {
        Row: {
          created_at: string;
          emoji: string;
          id: string;
          post_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          emoji: string;
          id?: string;
          post_id: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          emoji?: string;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      post_comments: {
        Row: {
          author: string;
          body: string;
          created_at: string;
          id: string;
          is_admin_reply: boolean;
          lang: string;
          parent_comment_id: string | null;
          post_id: string;
          user_email: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          author?: string;
          body: string;
          created_at?: string;
          id?: string;
          is_admin_reply?: boolean;
          lang?: string;
          parent_comment_id?: string | null;
          post_id: string;
          user_email?: string;
          user_id?: string | null;
        };
        Update: {
          author?: string;
          body?: string;
          created_at?: string;
          id?: string;
          is_admin_reply?: boolean;
          lang?: string;
          parent_comment_id?: string | null;
          post_id?: string;
          user_email?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      admin_activity: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          id: string;
          record_id: string;
          table_name: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          id?: string;
          record_id: string;
          table_name: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          id?: string;
          record_id?: string;
          table_name?: string;
        };
        Relationships: [];
      };
      donation_transactions: {
        Row: {
          amount: number;
          created_at: string;
          currency: string;
          donor_name: string | null;
          id: string;
          provider: string;
          provider_reference: string;
          status: string;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          currency?: string;
          donor_name?: string | null;
          id?: string;
          provider: string;
          provider_reference: string;
          status?: string;
          verified_at?: string | null;
        };
        Update: {
          amount?: number;
          created_at?: string;
          currency?: string;
          donor_name?: string | null;
          id?: string;
          provider?: string;
          provider_reference?: string;
          status?: string;
          verified_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "editor";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor"],
    },
  },
} as const;
