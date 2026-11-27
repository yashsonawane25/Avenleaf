export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          id: number;
          metadata: Json;
          target_id: string | null;
          target_type: string;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          id?: number;
          metadata?: Json;
          target_id?: string | null;
          target_type: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          id?: number;
          metadata?: Json;
          target_id?: string | null;
          target_type?: string;
        };
        Relationships: [];
      };
      authors: {
        Row: {
          avatar_path: string | null;
          bio: string | null;
          created_at: string;
          id: string;
          name: string;
          role_title: string | null;
          slug: string;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          id?: string;
          name: string;
          role_title?: string | null;
          slug: string;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          id?: string;
          name?: string;
          role_title?: string | null;
          slug?: string;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [];
      };
      blog_categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          author_id: string | null;
          category_id: string | null;
          content_markdown: string;
          cover_image_path: string | null;
          created_at: string;
          excerpt: string;
          id: string;
          published_at: string | null;
          reading_time_minutes: number;
          scheduled_for: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: Database['public']['Enums']['post_status'];
          tags: string[];
          title: string;
          updated_at: string;
        };
        Insert: {
          author_id?: string | null;
          category_id?: string | null;
          content_markdown: string;
          cover_image_path?: string | null;
          created_at?: string;
          excerpt: string;
          id?: string;
          published_at?: string | null;
          reading_time_minutes?: number;
          scheduled_for?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          status?: Database['public']['Enums']['post_status'];
          tags?: string[];
          title: string;
          updated_at?: string;
        };
        Update: {
          author_id?: string | null;
          category_id?: string | null;
          content_markdown?: string;
          cover_image_path?: string | null;
          created_at?: string;
          excerpt?: string;
          id?: string;
          published_at?: string | null;
          reading_time_minutes?: number;
          scheduled_for?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          status?: Database['public']['Enums']['post_status'];
          tags?: string[];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'blog_posts_author_id_fkey';
            columns: ['author_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blog_posts_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'blog_categories';
            referencedColumns: ['id'];
          },
        ];
      };
      book_files: {
        Row: {
          book_version_id: string;
          created_at: string;
          file_size_bytes: number;
          id: string;
          sha256_hash: string | null;
          storage_bucket: string;
          storage_path: string;
        };
        Insert: {
          book_version_id: string;
          created_at?: string;
          file_size_bytes?: number;
          id?: string;
          sha256_hash?: string | null;
          storage_bucket?: string;
          storage_path: string;
        };
        Update: {
          book_version_id?: string;
          created_at?: string;
          file_size_bytes?: number;
          id?: string;
          sha256_hash?: string | null;
          storage_bucket?: string;
          storage_path?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'book_files_book_version_id_fkey';
            columns: ['book_version_id'];
            isOneToOne: false;
            referencedRelation: 'book_versions';
            referencedColumns: ['id'];
          },
        ];
      };
      book_previews: {
        Row: {
          book_id: string;
          created_at: string;
          excerpt_markdown: string | null;
          id: string;
          page_count: number;
          storage_path: string | null;
          updated_at: string;
        };
        Insert: {
          book_id: string;
          created_at?: string;
          excerpt_markdown?: string | null;
          id?: string;
          page_count?: number;
          storage_path?: string | null;
          updated_at?: string;
        };
        Update: {
          book_id?: string;
          created_at?: string;
          excerpt_markdown?: string | null;
          id?: string;
          page_count?: number;
          storage_path?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'book_previews_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: true;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      book_versions: {
        Row: {
          book_id: string;
          changelog: string | null;
          created_at: string;
          id: string;
          is_current: boolean;
          published_at: string;
          version_label: string;
        };
        Insert: {
          book_id: string;
          changelog?: string | null;
          created_at?: string;
          id?: string;
          is_current?: boolean;
          published_at?: string;
          version_label: string;
        };
        Update: {
          book_id?: string;
          changelog?: string | null;
          created_at?: string;
          id?: string;
          is_current?: boolean;
          published_at?: string;
          version_label?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'book_versions_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      bookmarks: {
        Row: {
          book_id: string;
          created_at: string;
          id: string;
          label: string | null;
          page_number: number;
          user_id: string;
        };
        Insert: {
          book_id: string;
          created_at?: string;
          id?: string;
          label?: string | null;
          page_number: number;
          user_id: string;
        };
        Update: {
          book_id?: string;
          created_at?: string;
          id?: string;
          label?: string | null;
          page_number?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bookmarks_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      books: {
        Row: {
          author_id: string | null;
          base_tilt_deg: number;
          category_id: string | null;
          compare_at_minor: number | null;
          cover_hex: string;
          cover_image_path: string | null;
          created_at: string;
          currency: string;
          difficulty: Database['public']['Enums']['difficulty_level'];
          endpaper_hex: string;
          file_format: string;
          full_description: string;
          gallery_paths: Json;
          id: string;
          is_featured_orbit: boolean;
          is_new_release: boolean;
          isbn: string | null;
          language: string;
          learning_outcomes: Json;
          license_terms: string;
          orbit_order: number;
          page_count: number;
          price_minor: number;
          published_at: string | null;
          search_tsv: unknown;
          seo_description: string | null;
          seo_keywords: string[];
          seo_title: string | null;
          short_description: string;
          slug: string;
          spine_hex: string;
          status: Database['public']['Enums']['publish_status'];
          subcategory_id: string | null;
          subtitle: string | null;
          table_of_contents: Json;
          title: string;
          update_eligible: boolean;
          updated_at: string;
        };
        Insert: {
          author_id?: string | null;
          base_tilt_deg?: number;
          category_id?: string | null;
          compare_at_minor?: number | null;
          cover_hex?: string;
          cover_image_path?: string | null;
          created_at?: string;
          currency?: string;
          difficulty?: Database['public']['Enums']['difficulty_level'];
          endpaper_hex?: string;
          file_format?: string;
          full_description: string;
          gallery_paths?: Json;
          id?: string;
          is_featured_orbit?: boolean;
          is_new_release?: boolean;
          isbn?: string | null;
          language?: string;
          learning_outcomes?: Json;
          license_terms?: string;
          orbit_order?: number;
          page_count?: number;
          price_minor: number;
          published_at?: string | null;
          search_tsv?: unknown;
          seo_description?: string | null;
          seo_keywords?: string[];
          seo_title?: string | null;
          short_description: string;
          slug: string;
          spine_hex?: string;
          status?: Database['public']['Enums']['publish_status'];
          subcategory_id?: string | null;
          subtitle?: string | null;
          table_of_contents?: Json;
          title: string;
          update_eligible?: boolean;
          updated_at?: string;
        };
        Update: {
          author_id?: string | null;
          base_tilt_deg?: number;
          category_id?: string | null;
          compare_at_minor?: number | null;
          cover_hex?: string;
          cover_image_path?: string | null;
          created_at?: string;
          currency?: string;
          difficulty?: Database['public']['Enums']['difficulty_level'];
          endpaper_hex?: string;
          file_format?: string;
          full_description?: string;
          gallery_paths?: Json;
          id?: string;
          is_featured_orbit?: boolean;
          is_new_release?: boolean;
          isbn?: string | null;
          language?: string;
          learning_outcomes?: Json;
          license_terms?: string;
          orbit_order?: number;
          page_count?: number;
          price_minor?: number;
          published_at?: string | null;
          search_tsv?: unknown;
          seo_description?: string | null;
          seo_keywords?: string[];
          seo_title?: string | null;
          short_description?: string;
          slug?: string;
          spine_hex?: string;
          status?: Database['public']['Enums']['publish_status'];
          subcategory_id?: string | null;
          subtitle?: string | null;
          table_of_contents?: Json;
          title?: string;
          update_eligible?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'books_author_id_fkey';
            columns: ['author_id'];
            isOneToOne: false;
            referencedRelation: 'authors';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'books_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'books_subcategory_id_fkey';
            columns: ['subcategory_id'];
            isOneToOne: false;
            referencedRelation: 'subcategories';
            referencedColumns: ['id'];
          },
        ];
      };
      bundle_items: {
        Row: {
          book_id: string;
          bundle_id: string;
          sort_order: number;
        };
        Insert: {
          book_id: string;
          bundle_id: string;
          sort_order?: number;
        };
        Update: {
          book_id?: string;
          bundle_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'bundle_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bundle_items_bundle_id_fkey';
            columns: ['bundle_id'];
            isOneToOne: false;
            referencedRelation: 'bundles';
            referencedColumns: ['id'];
          },
        ];
      };
      bundles: {
        Row: {
          compare_at_minor: number | null;
          cover_image_path: string | null;
          created_at: string;
          currency: string;
          description: string;
          id: string;
          is_featured: boolean;
          price_minor: number;
          slug: string;
          status: Database['public']['Enums']['publish_status'];
          subtitle: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          compare_at_minor?: number | null;
          cover_image_path?: string | null;
          created_at?: string;
          currency?: string;
          description: string;
          id?: string;
          is_featured?: boolean;
          price_minor: number;
          slug: string;
          status?: Database['public']['Enums']['publish_status'];
          subtitle?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          compare_at_minor?: number | null;
          cover_image_path?: string | null;
          created_at?: string;
          currency?: string;
          description?: string;
          id?: string;
          is_featured?: boolean;
          price_minor?: number;
          slug?: string;
          status?: Database['public']['Enums']['publish_status'];
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          book_id: string | null;
          bundle_id: string | null;
          cart_id: string;
          created_at: string;
          id: string;
          quantity: number;
          user_id: string;
        };
        Insert: {
          book_id?: string | null;
          bundle_id?: string | null;
          cart_id: string;
          created_at?: string;
          id?: string;
          quantity?: number;
          user_id: string;
        };
        Update: {
          book_id?: string | null;
          bundle_id?: string | null;
          cart_id?: string;
          created_at?: string;
          id?: string;
          quantity?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cart_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cart_items_bundle_id_fkey';
            columns: ['bundle_id'];
            isOneToOne: false;
            referencedRelation: 'bundles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cart_items_cart_id_fkey';
            columns: ['cart_id'];
            isOneToOne: false;
            referencedRelation: 'carts';
            referencedColumns: ['id'];
          },
        ];
      };
      carts: {
        Row: {
          created_at: string;
          id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          icon_name: string | null;
          id: string;
          is_active: boolean;
          name: string;
          slug: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          icon_name?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          slug: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          icon_name?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      certificates: {
        Row: {
          book_id: string | null;
          certificate_code: string;
          id: string;
          issued_at: string;
          recipient_name: string;
          roadmap_id: string | null;
          user_id: string;
        };
        Insert: {
          book_id?: string | null;
          certificate_code: string;
          id?: string;
          issued_at?: string;
          recipient_name: string;
          roadmap_id?: string | null;
          user_id: string;
        };
        Update: {
          book_id?: string | null;
          certificate_code?: string;
          id?: string;
          issued_at?: string;
          recipient_name?: string;
          roadmap_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'certificates_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'certificates_roadmap_id_fkey';
            columns: ['roadmap_id'];
            isOneToOne: false;
            referencedRelation: 'roadmaps';
            referencedColumns: ['id'];
          },
        ];
      };
      collection_items: {
        Row: {
          book_id: string;
          collection_id: string;
          sort_order: number;
        };
        Insert: {
          book_id: string;
          collection_id: string;
          sort_order?: number;
        };
        Update: {
          book_id?: string;
          collection_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'collection_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'collection_items_collection_id_fkey';
            columns: ['collection_id'];
            isOneToOne: false;
            referencedRelation: 'collections';
            referencedColumns: ['id'];
          },
        ];
      };
      collections: {
        Row: {
          cover_image_path: string | null;
          created_at: string;
          description: string | null;
          id: string;
          slug: string;
          sort_order: number;
          status: Database['public']['Enums']['publish_status'];
          title: string;
          updated_at: string;
        };
        Insert: {
          cover_image_path?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          slug: string;
          sort_order?: number;
          status?: Database['public']['Enums']['publish_status'];
          title: string;
          updated_at?: string;
        };
        Update: {
          cover_image_path?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          slug?: string;
          sort_order?: number;
          status?: Database['public']['Enums']['publish_status'];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          message: string;
          name: string;
          status: string;
          subject: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          message: string;
          name: string;
          status?: string;
          subject: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          message?: string;
          name?: string;
          status?: string;
          subject?: string;
        };
        Relationships: [];
      };
      coupon_redemptions: {
        Row: {
          coupon_id: string;
          id: string;
          order_id: string;
          redeemed_at: string;
          user_id: string;
        };
        Insert: {
          coupon_id: string;
          id?: string;
          order_id: string;
          redeemed_at?: string;
          user_id: string;
        };
        Update: {
          coupon_id?: string;
          id?: string;
          order_id?: string;
          redeemed_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'coupon_redemptions_coupon_id_fkey';
            columns: ['coupon_id'];
            isOneToOne: false;
            referencedRelation: 'coupons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'coupon_redemptions_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      coupons: {
        Row: {
          applicable_book_ids: string[];
          applicable_category_ids: string[];
          code: string;
          created_at: string;
          description: string | null;
          discount_type: Database['public']['Enums']['coupon_discount_type'];
          discount_value: number;
          ends_at: string | null;
          id: string;
          is_active: boolean;
          max_uses: number | null;
          min_order_minor: number;
          per_user_limit: number;
          starts_at: string | null;
          used_count: number;
        };
        Insert: {
          applicable_book_ids?: string[];
          applicable_category_ids?: string[];
          code: string;
          created_at?: string;
          description?: string | null;
          discount_type: Database['public']['Enums']['coupon_discount_type'];
          discount_value: number;
          ends_at?: string | null;
          id?: string;
          is_active?: boolean;
          max_uses?: number | null;
          min_order_minor?: number;
          per_user_limit?: number;
          starts_at?: string | null;
          used_count?: number;
        };
        Update: {
          applicable_book_ids?: string[];
          applicable_category_ids?: string[];
          code?: string;
          created_at?: string;
          description?: string | null;
          discount_type?: Database['public']['Enums']['coupon_discount_type'];
          discount_value?: number;
          ends_at?: string | null;
          id?: string;
          is_active?: boolean;
          max_uses?: number | null;
          min_order_minor?: number;
          per_user_limit?: number;
          starts_at?: string | null;
          used_count?: number;
        };
        Relationships: [];
      };
      customer_collection_items: {
        Row: {
          added_at: string;
          book_id: string;
          collection_id: string;
        };
        Insert: {
          added_at?: string;
          book_id: string;
          collection_id: string;
        };
        Update: {
          added_at?: string;
          book_id?: string;
          collection_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'customer_collection_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'customer_collection_items_collection_id_fkey';
            columns: ['collection_id'];
            isOneToOne: false;
            referencedRelation: 'customer_collections';
            referencedColumns: ['id'];
          },
        ];
      };
      customer_collections: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      download_logs: {
        Row: {
          book_id: string;
          book_version_id: string | null;
          created_at: string;
          delivery_type: string;
          id: string;
          ip_hash: string | null;
          user_id: string;
        };
        Insert: {
          book_id: string;
          book_version_id?: string | null;
          created_at?: string;
          delivery_type?: string;
          id?: string;
          ip_hash?: string | null;
          user_id: string;
        };
        Update: {
          book_id?: string;
          book_version_id?: string | null;
          created_at?: string;
          delivery_type?: string;
          id?: string;
          ip_hash?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'download_logs_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'download_logs_book_version_id_fkey';
            columns: ['book_version_id'];
            isOneToOne: false;
            referencedRelation: 'book_versions';
            referencedColumns: ['id'];
          },
        ];
      };
      email_delivery_logs: {
        Row: {
          created_at: string;
          id: string;
          payload: Json;
          provider: string;
          recipient_email: string;
          status: string;
          subject: string;
          template_key: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          payload?: Json;
          provider?: string;
          recipient_email: string;
          status?: string;
          subject: string;
          template_key?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          payload?: Json;
          provider?: string;
          recipient_email?: string;
          status?: string;
          subject?: string;
          template_key?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'email_delivery_logs_template_key_fkey';
            columns: ['template_key'];
            isOneToOne: false;
            referencedRelation: 'email_templates';
            referencedColumns: ['key'];
          },
        ];
      };
      email_templates: {
        Row: {
          body_markdown: string;
          key: string;
          name: string;
          subject_template: string;
          updated_at: string;
        };
        Insert: {
          body_markdown: string;
          key: string;
          name: string;
          subject_template: string;
          updated_at?: string;
        };
        Update: {
          body_markdown?: string;
          key?: string;
          name?: string;
          subject_template?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      merchant_policies: {
        Row: {
          content_markdown: string;
          is_published: boolean;
          slug: string;
          title: string;
          updated_at: string;
          updated_by: string | null;
          version: string;
        };
        Insert: {
          content_markdown: string;
          is_published?: boolean;
          slug: string;
          title: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: string;
        };
        Update: {
          content_markdown?: string;
          is_published?: boolean;
          slug?: string;
          title?: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'merchant_policies_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      newsletter_subscribers: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          preferences: Json;
          status: string;
          unsubscribe_token: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          preferences?: Json;
          status?: string;
          unsubscribe_token?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          preferences?: Json;
          status?: string;
          unsubscribe_token?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          book_id: string | null;
          bundle_id: string | null;
          id: string;
          order_id: string;
          quantity: number;
          title_snapshot: string;
          unit_price_minor: number;
        };
        Insert: {
          book_id?: string | null;
          bundle_id?: string | null;
          id?: string;
          order_id: string;
          quantity?: number;
          title_snapshot: string;
          unit_price_minor: number;
        };
        Update: {
          book_id?: string | null;
          bundle_id?: string | null;
          id?: string;
          order_id?: string;
          quantity?: number;
          title_snapshot?: string;
          unit_price_minor?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'order_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_bundle_id_fkey';
            columns: ['bundle_id'];
            isOneToOne: false;
            referencedRelation: 'bundles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      orders: {
        Row: {
          coupon_id: string | null;
          created_at: string;
          currency: string;
          discount_minor: number;
          id: string;
          idempotency_key: string;
          mode: string;
          order_number: string;
          paid_at: string | null;
          provider: string;
          provider_order_id: string | null;
          status: Database['public']['Enums']['order_status'];
          subtotal_minor: number;
          tax_minor: number;
          total_minor: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          coupon_id?: string | null;
          created_at?: string;
          currency?: string;
          discount_minor?: number;
          id?: string;
          idempotency_key: string;
          mode?: string;
          order_number: string;
          paid_at?: string | null;
          provider?: string;
          provider_order_id?: string | null;
          status?: Database['public']['Enums']['order_status'];
          subtotal_minor: number;
          tax_minor?: number;
          total_minor: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          coupon_id?: string | null;
          created_at?: string;
          currency?: string;
          discount_minor?: number;
          id?: string;
          idempotency_key?: string;
          mode?: string;
          order_number?: string;
          paid_at?: string | null;
          provider?: string;
          provider_order_id?: string | null;
          status?: Database['public']['Enums']['order_status'];
          subtotal_minor?: number;
          tax_minor?: number;
          total_minor?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'orders_coupon_id_fkey';
            columns: ['coupon_id'];
            isOneToOne: false;
            referencedRelation: 'coupons';
            referencedColumns: ['id'];
          },
        ];
      };
      payment_events: {
        Row: {
          event_type: string;
          id: string;
          payload: Json;
          processed_at: string;
          provider: string;
          provider_event_id: string;
        };
        Insert: {
          event_type: string;
          id?: string;
          payload?: Json;
          processed_at?: string;
          provider: string;
          provider_event_id: string;
        };
        Update: {
          event_type?: string;
          id?: string;
          payload?: Json;
          processed_at?: string;
          provider?: string;
          provider_event_id?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          amount_minor: number;
          created_at: string;
          currency: string;
          id: string;
          order_id: string;
          provider: string;
          provider_payment_id: string | null;
          raw_metadata: Json;
          status: string;
        };
        Insert: {
          amount_minor: number;
          created_at?: string;
          currency?: string;
          id?: string;
          order_id: string;
          provider: string;
          provider_payment_id?: string | null;
          raw_metadata?: Json;
          status: string;
        };
        Update: {
          amount_minor?: number;
          created_at?: string;
          currency?: string;
          id?: string;
          order_id?: string;
          provider?: string;
          provider_payment_id?: string | null;
          raw_metadata?: Json;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'payments_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          deletion_requested_at: string | null;
          email: string | null;
          email_verified_at: string | null;
          full_name: string | null;
          id: string;
          marketing_opt_in: boolean;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          deletion_requested_at?: string | null;
          email?: string | null;
          email_verified_at?: string | null;
          full_name?: string | null;
          id: string;
          marketing_opt_in?: boolean;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          deletion_requested_at?: string | null;
          email?: string | null;
          email_verified_at?: string | null;
          full_name?: string | null;
          id?: string;
          marketing_opt_in?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      purchase_entitlements: {
        Row: {
          book_id: string;
          granted_at: string;
          id: string;
          license_code: string;
          order_id: string | null;
          revoked_at: string | null;
          source: Database['public']['Enums']['entitlement_source'];
          user_id: string;
        };
        Insert: {
          book_id: string;
          granted_at?: string;
          id?: string;
          license_code?: string;
          order_id?: string | null;
          revoked_at?: string | null;
          source?: Database['public']['Enums']['entitlement_source'];
          user_id: string;
        };
        Update: {
          book_id?: string;
          granted_at?: string;
          id?: string;
          license_code?: string;
          order_id?: string | null;
          revoked_at?: string | null;
          source?: Database['public']['Enums']['entitlement_source'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'purchase_entitlements_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchase_entitlements_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      reading_notes: {
        Row: {
          book_id: string;
          created_at: string;
          id: string;
          note_text: string;
          page_number: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          book_id: string;
          created_at?: string;
          id?: string;
          note_text: string;
          page_number?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          book_id?: string;
          created_at?: string;
          id?: string;
          note_text?: string;
          page_number?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reading_notes_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      reading_progress: {
        Row: {
          book_id: string;
          current_page: number;
          id: string;
          theme: Database['public']['Enums']['reader_theme'];
          total_pages: number;
          updated_at: string;
          user_id: string;
          zoom: number;
        };
        Insert: {
          book_id: string;
          current_page?: number;
          id?: string;
          theme?: Database['public']['Enums']['reader_theme'];
          total_pages?: number;
          updated_at?: string;
          user_id: string;
          zoom?: number;
        };
        Update: {
          book_id?: string;
          current_page?: number;
          id?: string;
          theme?: Database['public']['Enums']['reader_theme'];
          total_pages?: number;
          updated_at?: string;
          user_id?: string;
          zoom?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'reading_progress_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      refunds: {
        Row: {
          amount_minor: number;
          created_at: string;
          id: string;
          order_id: string;
          payment_id: string | null;
          processed_by: string | null;
          reason: string;
          status: string;
        };
        Insert: {
          amount_minor: number;
          created_at?: string;
          id?: string;
          order_id: string;
          payment_id?: string | null;
          processed_by?: string | null;
          reason: string;
          status?: string;
        };
        Update: {
          amount_minor?: number;
          created_at?: string;
          id?: string;
          order_id?: string;
          payment_id?: string | null;
          processed_by?: string | null;
          reason?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'refunds_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'refunds_payment_id_fkey';
            columns: ['payment_id'];
            isOneToOne: false;
            referencedRelation: 'payments';
            referencedColumns: ['id'];
          },
        ];
      };
      reviews: {
        Row: {
          body: string;
          book_id: string;
          created_at: string;
          id: string;
          rating: number;
          status: string;
          title: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          body: string;
          book_id: string;
          created_at?: string;
          id?: string;
          rating: number;
          status?: string;
          title?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          body?: string;
          book_id?: string;
          created_at?: string;
          id?: string;
          rating?: number;
          status?: string;
          title?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reviews_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      roadmap_items: {
        Row: {
          book_id: string;
          id: string;
          milestone_note: string | null;
          roadmap_id: string;
          step_order: number;
        };
        Insert: {
          book_id: string;
          id?: string;
          milestone_note?: string | null;
          roadmap_id: string;
          step_order?: number;
        };
        Update: {
          book_id?: string;
          id?: string;
          milestone_note?: string | null;
          roadmap_id?: string;
          step_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'roadmap_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'roadmap_items_roadmap_id_fkey';
            columns: ['roadmap_id'];
            isOneToOne: false;
            referencedRelation: 'roadmaps';
            referencedColumns: ['id'];
          },
        ];
      };
      roadmaps: {
        Row: {
          cover_image_path: string | null;
          created_at: string;
          description: string;
          difficulty: Database['public']['Enums']['difficulty_level'];
          estimated_hours: number;
          id: string;
          slug: string;
          status: Database['public']['Enums']['publish_status'];
          title: string;
          updated_at: string;
        };
        Insert: {
          cover_image_path?: string | null;
          created_at?: string;
          description: string;
          difficulty?: Database['public']['Enums']['difficulty_level'];
          estimated_hours?: number;
          id?: string;
          slug: string;
          status?: Database['public']['Enums']['publish_status'];
          title: string;
          updated_at?: string;
        };
        Update: {
          cover_image_path?: string | null;
          created_at?: string;
          description?: string;
          difficulty?: Database['public']['Enums']['difficulty_level'];
          estimated_hours?: number;
          id?: string;
          slug?: string;
          status?: Database['public']['Enums']['publish_status'];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      role_permissions: {
        Row: {
          id: number;
          permission: Database['public']['Enums']['app_permission'];
          role: Database['public']['Enums']['app_role'];
        };
        Insert: {
          id?: number;
          permission: Database['public']['Enums']['app_permission'];
          role: Database['public']['Enums']['app_role'];
        };
        Update: {
          id?: number;
          permission?: Database['public']['Enums']['app_permission'];
          role?: Database['public']['Enums']['app_role'];
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          is_public: boolean;
          key: string;
          updated_at: string;
          updated_by: string | null;
          value: Json;
        };
        Insert: {
          is_public?: boolean;
          key: string;
          updated_at?: string;
          updated_by?: string | null;
          value: Json;
        };
        Update: {
          is_public?: boolean;
          key?: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json;
        };
        Relationships: [
          {
            foreignKeyName: 'site_settings_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      subcategories: {
        Row: {
          category_id: string;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          slug: string;
          sort_order: number;
        };
        Insert: {
          category_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          category_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'subcategories_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: number;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: number;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: number;
          role?: Database['public']['Enums']['app_role'];
          user_id?: string;
        };
        Relationships: [];
      };
      wishlists: {
        Row: {
          book_id: string;
          created_at: string;
          id: string;
          user_id: string;
        };
        Insert: {
          book_id: string;
          created_at?: string;
          id?: string;
          user_id: string;
        };
        Update: {
          book_id?: string;
          created_at?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'wishlists_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      admin_daily_sales_summary: {
        Row: {
          currency: string | null;
          gross_minor: number | null;
          mode: string | null;
          paid_order_count: number | null;
          sale_date: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      custom_access_token_hook: { Args: { event: Json }; Returns: Json };
    };
    Enums: {
      app_permission:
        | 'books.manage'
        | 'blog.manage'
        | 'categories.manage'
        | 'orders.manage'
        | 'customers.manage'
        | 'coupons.manage'
        | 'content.manage'
        | 'analytics.view'
        | 'audit.view'
        | 'emails.manage'
        | 'settings.manage';
      app_role: 'admin' | 'editor' | 'customer';
      coupon_discount_type: 'percent' | 'fixed_minor';
      difficulty_level: 'beginner' | 'intermediate' | 'advanced' | 'all';
      entitlement_source: 'purchase' | 'bundle' | 'admin_grant' | 'test_purchase';
      order_status: 'pending' | 'paid' | 'test_paid' | 'failed' | 'refunded' | 'cancelled';
      post_status: 'draft' | 'published' | 'scheduled' | 'archived';
      publish_status: 'draft' | 'published' | 'archived';
      reader_theme: 'paper' | 'sepia' | 'night';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_permission: [
        'books.manage',
        'blog.manage',
        'categories.manage',
        'orders.manage',
        'customers.manage',
        'coupons.manage',
        'content.manage',
        'analytics.view',
        'audit.view',
        'emails.manage',
        'settings.manage',
      ],
      app_role: ['admin', 'editor', 'customer'],
      coupon_discount_type: ['percent', 'fixed_minor'],
      difficulty_level: ['beginner', 'intermediate', 'advanced', 'all'],
      entitlement_source: ['purchase', 'bundle', 'admin_grant', 'test_purchase'],
      order_status: ['pending', 'paid', 'test_paid', 'failed', 'refunded', 'cancelled'],
      post_status: ['draft', 'published', 'scheduled', 'archived'],
      publish_status: ['draft', 'published', 'archived'],
      reader_theme: ['paper', 'sepia', 'night'],
    },
  },
} as const;
