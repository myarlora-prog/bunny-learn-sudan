import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Loader2,
  Layers,
  Users,
  BookOpen,
  Megaphone,
  CreditCard,
  Settings2,
  Upload,
  FileCheck2,
  Gift,
  ArrowRight,
  Lock,
  Sparkles,
  MessageSquare,
  Share2,
  ListChecks,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { useRequireAdmin } from "@/lib/guards";
import { AdminLessonAccess } from "@/components/admin-lesson-access";
import { AdminExplanationEditor } from "@/components/admin-explanation-editor";
import { AdminSummaryEditor } from "@/components/admin-summary-editor";
import { AdminAiFormat } from "@/components/admin-ai-format";
import { AdminAiKeys } from "@/components/admin-ai-keys";
import { AdminSubjectExams } from "@/components/admin-subject-exams";
import { AdminFeedback } from "@/components/feedback";
import { AdminSocialSettings } from "@/components/social-links";
import { AdminExamManager } from "@/components/admin-exam-manager";
import { AdminReferralShare } from "@/components/admin-referral-share";
import { AdminTour } from "@/components/admin-tour";
import { OwnerSecurityGate, OwnerSecuritySettings } from "@/components/owner-security";
import { AdminRecontext } from "@/components/admin-recontext";
import {
  AdminAnnouncements,
  AdminCurriculum,
  AdminDashboard,
  AdminDrafts,
  AdminPublished,
  AdminReferrals,
  AdminSettings,
  AdminSubscriptions,
  AdminUpload,
  AdminUsers,
} from "@/components/admin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم | نوابغ" },
      { name: "description", content: "لوحة تحكم خاصة بمالك تطبيق نوابغ لإدارة المنهج والمستخدمين والاشتراكات." },
      { property: "og:title", content: "لوحة التحكم | نوابغ" },
      { property: "og:description", content: "إدارة المنهج والمستخدمين والاشتراكات في نوابغ." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

const SETTING_KEYS = [
  { key: "whatsapp_by_country", label: "أرقام دعم واتساب حسب الدولة", hint: 'JSON: {"السودان":"رقم الدعم الحقيقي","السعودية":"رقم الدعم الحقيقي"}' },
  { key: "whatsapp_link", label: "رابط واتساب للاشتراك", hint: "مثال: https://wa.me/2499XXXXXXX" },
  { key: "energy_daily", label: "الطاقة اليومية", hint: "العدد الأساسي يوميًا" },
  { key: "energy_regen_minutes", label: "دقائق تجديد الطاقة" },
  { key: "energy_regen_max", label: "أقصى طاقة متجددة" },
  { key: "referral_goal", label: "عدد الإحالات المطلوبة للمكافأة" },
  { key: "referral_reward_days", label: "أيام السوبر كمكافأة" },
];

type SectionId =
  | "explanations"
  | "summaries"
  | "exams"
  | "examManager"
  | "format"
  | "recontext"
  | "aikeys"
  | "curriculum"
  | "upload"
  | "drafts"
  | "published"
  | "access"
  | "users"
  | "subs"
  | "announcements"
  | "referrals"
  | "feedback"
  | "social"
  | "referralShare"
  | "tour"
  | "security"
  | "settings";

const SECTIONS: { id: SectionId; label: string; desc: string; Icon: typeof BookOpen }[] = [
  { id: "explanations", label: "تعديل شرح الدروس", desc: "تحرير شرح الدروس الموجودة وحفظ النسخ السابقة", Icon: BookOpen },
  { id: "summaries", label: "تنسيق نقاط الملخص", desc: "تنسيق كل نقطة من ملخص الدرس أو الوحدة أو المادة", Icon: BookOpen },
  { id: "format", label: "تنسيق الشروحات بالذكاء الاصطناعي", desc: "درس أو وحدة أو مادة كاملة مع المراجعة قبل الاعتماد", Icon: Sparkles },
  { id: "recontext", label: "إعادة سياق المواد", desc: "إعادة صياغة من نص الكتاب الأصلي مع المعاينة والاعتماد", Icon: RefreshCw },
  { id: "aikeys", label: "إدارة مفاتيح AI", desc: "إضافة واختبار وترتيب مفاتيح الذكاء الاصطناعي", Icon: Settings2 },
  { id: "exams", label: "إضافة اختبار للمادة", desc: "إنشاء ومراجعة وحفظ ونشر الاختبارات", Icon: FileCheck2 },
  { id: "examManager", label: "إدارة الاختبارات", desc: "عرض وتعديل وحذف اختبارات المواد والوحدات", Icon: ListChecks },
  { id: "curriculum", label: "إدارة المنهج", desc: "المراحل، الصفوف، المواد، الوحدات، الدروس", Icon: BookOpen },
  { id: "upload", label: "رفع كتاب ومعالجته", desc: "PDF أو TXT ← تحليل بالذكاء الاصطناعي", Icon: Upload },
  { id: "drafts", label: "مراجعة المسودات", desc: "تعديل المحتوى المستخرج ثم النشر", Icon: FileCheck2 },
  { id: "published", label: "المنهج المنشور", desc: "نشر أو إلغاء نشر الدروس", Icon: Layers },
  { id: "access", label: "إدارة إتاحة الدروس", desc: "فتح أو قفل الدروس لمستخدمي Free", Icon: Lock },
  { id: "users", label: "إدارة المستخدمين", desc: "الأدوار، النقاط، الاشتراك", Icon: Users },
  { id: "subs", label: "الاشتراكات", desc: "تفعيل وتمديد السوبر", Icon: CreditCard },
  { id: "announcements", label: "الإشعارات", desc: "إرسال إعلان لكل الطلاب", Icon: Megaphone },
  { id: "referrals", label: "الإحالات", desc: "متابعة دعوات الأصدقاء", Icon: Gift },
  { id: "feedback", label: "ملاحظات الطلاب", desc: "قراءة الملاحظات مرتبة من الأحدث", Icon: MessageSquare },
  { id: "social", label: "إعدادات تابعنا", desc: "روابط Instagram وTikTok وFacebook", Icon: Share2 },
  { id: "referralShare", label: "إعدادات دعوة الأصدقاء", desc: "تعديل نص الدعوة ورابط التطبيق", Icon: Gift },
  { id: "tour", label: "إدارة الجولة التعريفية", desc: "نصوص الخطوات وترتيبها وتفعيلها", Icon: ListChecks },
  { id: "security", label: "حماية لوحة المالك", desc: "كلمة المرور الرئيسية وكلمة الاستعادة وقفل اللوحة", Icon: ShieldCheck },
  { id: "settings", label: "الإعدادات", desc: "الطاقة، رابط واتساب، الإحالات", Icon: Settings2 },
];

const HIERARCHICAL_SECTIONS = new Set<SectionId>(["explanations", "summaries", "format", "recontext", "exams", "curriculum"]);

function SectionBody({ id, onExit }: { id: SectionId; onExit: () => void }) {
  if (id === "explanations") return <AdminExplanationEditor onExit={onExit} />;
  if (id === "summaries") return <AdminSummaryEditor onExit={onExit} />;
  if (id === "format") return <AdminAiFormat onExit={onExit} />;
  if (id === "recontext") return <AdminRecontext onExit={onExit} />;
  if (id === "aikeys") return <AdminAiKeys />;
  if (id === "exams") return <AdminSubjectExams onExit={onExit} />;
  if (id === "examManager") return <AdminExamManager />;
  if (id === "curriculum") return <AdminCurriculum onExit={onExit} />;
  if (id === "upload") return <AdminUpload />;
  if (id === "drafts") return <AdminDrafts />;
  if (id === "published") return <AdminPublished />;
  if (id === "access") return <AdminLessonAccess />;
  if (id === "users") return <AdminUsers />;
  if (id === "subs") return <AdminSubscriptions />;
  if (id === "announcements") return <AdminAnnouncements />;
  if (id === "referrals") return <AdminReferrals />;
  if (id === "feedback") return <AdminFeedback />;
  if (id === "social") return <AdminSocialSettings />;
  if (id === "referralShare") return <AdminReferralShare />;
  if (id === "tour") return <AdminTour />;
  if (id === "security") return <OwnerSecuritySettings />;
  return <AdminSettings keys={SETTING_KEYS} />;
}

function AdminPageContent() {
  const { isAdmin, hydrated } = useRequireAdmin();
  const [section, setSection] = useState<SectionId | null>(null);

  if (!hydrated || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-7 animate-spin text-primary" />
      </div>
    );
  }

  const active = SECTIONS.find((s) => s.id === section);

  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-5 pb-16 pt-8">
      <PageHeader
        title={active ? active.label : "لوحة التحكم"}
        subtitle={active ? active.desc : "خاصة بمالك التطبيق فقط"}
      />

      {active ? (
        <div className="flex flex-col gap-4">
          {!HIERARCHICAL_SECTIONS.has(active.id) && (
            <button
              className="press inline-flex w-fit items-center gap-1 rounded-2xl border border-border bg-card px-3 py-2 text-xs font-bold"
              onClick={() => setSection(null)}
            >
              <ArrowRight className="size-3.5" />
              رجوع للوحة
            </button>
          )}
          <SectionBody id={active.id} onExit={() => setSection(null)} />
        </div>
      ) : (
        <>
          <AdminDashboard />

          <div className="mt-6 flex flex-col gap-2.5">
            {SECTIONS.map(({ id, label, desc, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className="surface-card press flex items-center gap-3 p-4 text-right"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-soft">
                  <Icon className="size-5 text-primary" />
                </span>
                <div className="flex-1">
                  <h3 className="text-sm font-bold">{label}</h3>
                  <p className="text-[11px] text-muted-foreground">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <Link to="/curriculum" className="mt-6 inline-block text-xs font-bold text-primary">
        العودة للتطبيق
      </Link>
    </div>
  );
}

function AdminPage() {
  return <OwnerSecurityGate><AdminPageContent /></OwnerSecurityGate>;
}
