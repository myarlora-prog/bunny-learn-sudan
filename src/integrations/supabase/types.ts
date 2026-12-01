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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      _bak_summary_test: {
        Row: {
          key_points: Json | null
          lesson_id: string | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          key_points?: Json | null
          lesson_id?: string | null
          summary?: string | null
        }
        Update: {
          key_points?: Json | null
          lesson_id?: string | null
          summary?: string | null
        }
        Relationships: []
      }
      ai_keys: {
        Row: {
          api_key: string
          cooldown_until: string | null
          created_at: string
          enabled: boolean
          id: string
          label: string
          last_error: string | null
          last_kind: string | null
          last_status: string | null
          last_used_at: string | null
          model: string
          priority: number
          project_label: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          cooldown_until?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string
          last_error?: string | null
          last_kind?: string | null
          last_status?: string | null
          last_used_at?: string | null
          model: string
          priority?: number
          project_label?: string
          provider: string
          updated_at?: string
        }
        Update: {
          api_key?: string
          cooldown_until?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          label?: string
          last_error?: string | null
          last_kind?: string | null
          last_status?: string | null
          last_used_at?: string | null
          model?: string
          priority?: number
          project_label?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          active: boolean
          body: string
          created_at: string
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_notifications: {
        Row: {
          content: string
          created_at: string
          id: string
          kind: string
          read_at: string | null
          referral_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          referral_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          referral_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_notifications_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: true
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "app_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      curriculum_ai_jobs: {
        Row: {
          created_at: string
          cursor: number
          id: string
          items: NonNullable<Json>
          kind: string
          lease_until: string | null
          owner_id: string
          pause_reason: string | null
          results: NonNullable<Json>
          settings: NonNullable<Json>
          status: string
          subject_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cursor?: number
          id?: string
          items?: NonNullable<Json>
          kind: string
          lease_until?: string | null
          owner_id: string
          pause_reason?: string | null
          results?: NonNullable<Json>
          settings?: NonNullable<Json>
          status?: string
          subject_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cursor?: number
          id?: string
          items?: NonNullable<Json>
          kind?: string
          lease_until?: string | null
          owner_id?: string
          pause_reason?: string | null
          results?: NonNullable<Json>
          settings?: NonNullable<Json>
          status?: string
          subject_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_ai_jobs_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_drafts: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          flags: NonNullable<Json>
          grade_id: string | null
          id: string
          published_at: string | null
          source_name: string
          source_text: string
          stage_id: string | null
          status: string
          subject_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          flags?: NonNullable<Json>
          grade_id?: string | null
          id?: string
          published_at?: string | null
          source_name?: string
          source_text?: string
          stage_id?: string | null
          status?: string
          subject_id?: string | null
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          flags?: NonNullable<Json>
          grade_id?: string | null
          id?: string
          published_at?: string | null
          source_name?: string
          source_text?: string
          stage_id?: string | null
          status?: string
          subject_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_drafts_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_drafts_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_drafts_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_files: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          grade_id: string | null
          id: string
          notes: string | null
          status: string
          subject_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          grade_id?: string | null
          id?: string
          notes?: string | null
          status?: string
          subject_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          grade_id?: string | null
          id?: string
          notes?: string | null
          status?: string
          subject_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_files_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_files_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          content: string
          created_at: string
          id: string
          status: string
          student_email: string
          student_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          status?: string
          student_email: string
          student_name: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          status?: string
          student_email?: string
          student_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_progress: {
        Row: {
          flashcard_id: string
          known: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          flashcard_id: string
          known?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          flashcard_id?: string
          known?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_progress_flashcard_id_fkey"
            columns: ["flashcard_id"]
            isOneToOne: false
            referencedRelation: "flashcards"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcards: {
        Row: {
          back: string
          created_at: string
          front: string
          id: string
          lesson_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          back: string
          created_at?: string
          front: string
          id?: string
          lesson_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          back?: string
          created_at?: string
          front?: string
          id?: string
          lesson_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcards_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      grades: {
        Row: {
          access_type: string
          created_at: string
          id: string
          name: string
          sort_order: number
          stage_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_type?: string
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          stage_id: string
          updated_at?: string
        }
        Update: {
          access_type?: string
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          stage_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grades_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_content: {
        Row: {
          created_at: string
          explanation: string
          key_points: NonNullable<Json>
          key_terms: NonNullable<Json>
          lesson_id: string
          review_material: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          explanation?: string
          key_points?: NonNullable<Json>
          key_terms?: NonNullable<Json>
          lesson_id: string
          review_material?: string
          summary?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          explanation?: string
          key_points?: NonNullable<Json>
          key_terms?: NonNullable<Json>
          lesson_id?: string
          review_material?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_content_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: true
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_content_revisions: {
        Row: {
          created_at: string
          edited_by: string | null
          explanation: string
          field: string
          id: string
          lesson_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edited_by?: string | null
          explanation: string
          field?: string
          id?: string
          lesson_id: string
        }
        Update: {
          created_at?: string
          edited_by?: string | null
          explanation?: string
          field?: string
          id?: string
          lesson_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_content_revisions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_recontext_backups: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          flashcards: NonNullable<Json>
          id: string
          lesson_id: string
          quiz: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          flashcards: NonNullable<Json>
          id?: string
          lesson_id: string
          quiz: NonNullable<Json>
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          flashcards?: NonNullable<Json>
          id?: string
          lesson_id?: string
          quiz?: NonNullable<Json>
        }
        Relationships: []
      }
      lessons: {
        Row: {
          created_at: string
          duration_minutes: number
          free_access: boolean
          id: string
          published: boolean
          sort_order: number
          title: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number
          free_access?: boolean
          id?: string
          published?: boolean
          sort_order?: number
          title: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          free_access?: boolean
          id?: string
          published?: boolean
          sort_order?: number
          title?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_gate_grants: {
        Row: {
          expires_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_security: {
        Row: {
          created_at: string
          failed_attempts: number
          locked_until: string | null
          primary_hash: string
          recovery_hash: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed_attempts?: number
          locked_until?: string | null
          primary_hash: string
          recovery_hash: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          failed_attempts?: number
          locked_until?: string | null
          primary_hash?: string
          recovery_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      planner_tasks: {
        Row: {
          created_at: string
          done: boolean
          id: string
          subject: string | null
          task_date: string
          time_label: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          subject?: string | null
          task_date?: string
          time_label?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          subject?: string | null
          task_date?: string
          time_label?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_emoji: string
          created_at: string
          display_name: string
          email: string
          grade_id: string | null
          id: string
          referral_code: string | null
          referral_reward_granted: boolean
          referred_by: string | null
          stage_id: string | null
          time_zone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_emoji?: string
          created_at?: string
          display_name?: string
          email?: string
          grade_id?: string | null
          id: string
          referral_code?: string | null
          referral_reward_granted?: boolean
          referred_by?: string | null
          stage_id?: string | null
          time_zone?: string
          updated_at?: string
        }
        Update: {
          avatar_emoji?: string
          created_at?: string
          display_name?: string
          email?: string
          grade_id?: string | null
          id?: string
          referral_code?: string | null
          referral_reward_granted?: boolean
          referred_by?: string | null
          stage_id?: string | null
          time_zone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          created_at: string
          id: string
          lesson_id: string | null
          score: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          score?: number
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string | null
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          correct_index: number
          created_at: string
          explanation: string
          id: string
          lesson_id: string
          options: NonNullable<Json>
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          correct_index?: number
          created_at?: string
          explanation?: string
          id?: string
          lesson_id: string
          options?: NonNullable<Json>
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          correct_index?: number
          created_at?: string
          explanation?: string
          id?: string
          lesson_id?: string
          options?: NonNullable<Json>
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          activated_at: string | null
          code_used: string
          created_at: string
          id: string
          referred_user_id: string
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          code_used: string
          created_at?: string
          id?: string
          referred_user_id: string
          referrer_id: string
          status?: string
        }
        Update: {
          activated_at?: string | null
          code_used?: string
          created_at?: string
          id?: string
          referred_user_id?: string
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      stages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      subject_exams: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          published_at: string | null
          questions: NonNullable<Json>
          source_text: string
          status: string
          subject_id: string
          title: string
          unit_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          questions?: NonNullable<Json>
          source_text?: string
          status?: string
          subject_id: string
          title?: string
          unit_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          questions?: NonNullable<Json>
          source_text?: string
          status?: string
          subject_id?: string
          title?: string
          unit_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subject_exams_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_exams_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          color: string
          created_at: string
          grade_id: string
          icon: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          grade_id: string
          icon?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          grade_id?: string
          icon?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "grades"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_requests: {
        Row: {
          action: string
          created_at: string
          created_by: string | null
          request_key: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          created_by?: string | null
          request_key: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          created_by?: string | null
          request_key?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          expires_at: string
          grade_id: string
          id: string
          plan: string
          starts_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          grade_id: string
          id?: string
          plan: string
          starts_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          grade_id?: string
          id?: string
          plan?: string
          starts_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "grades"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_steps: {
        Row: {
          body: string
          default_body: string
          default_title: string
          enabled: boolean
          id: string
          page: string
          page_label: string
          sort_order: number
          step_key: string
          target_id: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          default_body: string
          default_title: string
          enabled?: boolean
          id?: string
          page: string
          page_label: string
          sort_order: number
          step_key: string
          target_id: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string
          default_body?: string
          default_title?: string
          enabled?: boolean
          id?: string
          page?: string
          page_label?: string
          sort_order?: number
          step_key?: string
          target_id?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      units: {
        Row: {
          created_at: string
          description: string | null
          id: string
          published: boolean
          sort_order: number
          subject_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          sort_order?: number
          subject_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          sort_order?: number
          subject_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          code: string
          earned_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          code?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_energy: {
        Row: {
          daily_used: number
          day_date: string
          regen_granted: number
          regen_started_at: string | null
          regen_used: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_used?: number
          day_date?: string
          regen_granted?: number
          regen_started_at?: string | null
          regen_used?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          daily_used?: number
          day_date?: string
          regen_granted?: number
          regen_started_at?: string | null
          regen_used?: number
          updated_at?: string
          user_id?: string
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
      user_settings: {
        Row: {
          created_at: string
          dark_mode: boolean
          notifications: boolean
          sound: boolean
          theme_mode: string
          tutorial_completed_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dark_mode?: boolean
          notifications?: boolean
          sound?: boolean
          theme_mode?: string
          tutorial_completed_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dark_mode?: boolean
          notifications?: boolean
          sound?: boolean
          theme_mode?: string
          tutorial_completed_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_stats: {
        Row: {
          created_at: string
          last_study_date: string | null
          longest_streak: number
          points: number
          streak: number
          study_days: number
          total_minutes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_study_date?: string | null
          longest_streak?: number
          points?: number
          streak?: number
          study_days?: number
          total_minutes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          last_study_date?: string | null
          longest_streak?: number
          points?: number
          streak?: number
          study_days?: number
          total_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_study_days: {
        Row: {
          first_opened_at: string
          last_opened_at: string
          lessons_opened: number
          study_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          first_opened_at?: string
          last_opened_at?: string
          lessons_opened?: number
          study_date: string
          user_id: string
        }
        Update: {
          first_opened_at?: string
          last_opened_at?: string
          lessons_opened?: number
          study_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_study_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_referral: { Args: { _uid: string }; Returns: undefined }
      admin_apply_recontext: {
        Args: {
          _content: Json
          _flashcards: Json
          _lesson_id: string
          _quiz: Json
        }
        Returns: Json
      }
      admin_cancel_super: { Args: { _user_id: string }; Returns: Json }
      admin_delete_subject_exam: { Args: { _id: string }; Returns: Json }
      admin_delete_unit_exams: { Args: { _subject_id: string }; Returns: Json }
      admin_grant_super: {
        Args: {
          _days: number
          _months: number
          _request_key: string
          _user_id: string
        }
        Returns: Json
      }
      admin_save_lesson_explanation: {
        Args: { _explanation: string; _lesson_id: string }
        Returns: Json
      }
      admin_save_lesson_points: {
        Args: { _key_points: Json; _lesson_id: string; _summary: string }
        Returns: Json
      }
      admin_save_lesson_summary: {
        Args: { _lesson_id: string; _summary: string }
        Returns: Json
      }
      admin_save_referral_share: {
        Args: { _app_url: string; _message: string }
        Returns: Json
      }
      admin_save_social_links: { Args: { _links: Json }; Returns: Json }
      admin_update_subject_exam: {
        Args: { _id: string; _questions: Json; _status: string; _title: string }
        Returns: Json
      }
      apply_referral_code: { Args: { _code: string }; Returns: Json }
      bump_streak: {
        Args: { _minutes: number; _points: number; _uid: string }
        Returns: undefined
      }
      can_access_lesson: { Args: { _lesson_id: string }; Returns: boolean }
      claim_curriculum_ai_job: { Args: { _id: string }; Returns: boolean }
      complete_lesson: { Args: { _lesson_id: string }; Returns: Json }
      energy_state: { Args: Record<PropertyKey, never>; Returns: Json }
      gen_referral_code: { Args: Record<PropertyKey, never>; Returns: string }
      grade_champions: {
        Args: { _grade_id?: string }
        Returns: {
          avatar_emoji: string
          display_name: string
          points: number
          rank: number
          user_id: string
        }[]
      }
      has_active_super: { Args: { _uid: string }; Returns: boolean }
      has_owner_role: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      lesson_grade: { Args: { _lesson_id: string }; Returns: string }
      log_ai_message: {
        Args: { _content: string; _role: string }
        Returns: undefined
      }
      mark_notifications_read: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      owner_gate_open: { Args: Record<PropertyKey, never>; Returns: boolean }
      qualify_referral: { Args: Record<PropertyKey, never>; Returns: Json }
      record_lesson_open: { Args: { _lesson_id: string }; Returns: Json }
      record_quiz_attempt: {
        Args: { _lesson_id: string; _score: number; _total: number }
        Returns: Json
      }
      referral_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      set_flashcard_progress: {
        Args: { _flashcard_id: string; _known: boolean }
        Returns: undefined
      }
      setting_int: { Args: { _default: number; _key: string }; Returns: number }
      spend_energy: { Args: { _amount?: number }; Returns: Json }
      submit_feedback: { Args: { _content: string }; Returns: Json }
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
