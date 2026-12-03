import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import AssessmentViewer from "@/components/AssessmentViewer";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Play,
  FileText,
  ClipboardList,
  CheckCircle,
  ChevronRight,
  MessageSquare,
  Send,
  Bell,
  Reply,
  BookOpen,
  Users,
  Star,
  ArrowLeft,
  Award,
  Lock,
} from "lucide-react";
import CourseCertificate from "@/components/CourseCertificate";
import LessonContent from "@/components/LessonContent";
import CubeMoveLabs from "@/components/CubeMoveLabs";
import QuantumVisualizations from "@/components/QuantumVisualizations";
import AIDataAnalyticsVisualizations from "@/components/AIDataAnalyticsVisualizations";
import AIDataAnalyticsCodeLab from "@/components/AIDataAnalyticsCodeLab";
import AntigravityWebLab from "@/components/AntigravityWebLab";
import AntigravityTerminalVisualization from "@/components/AntigravityTerminalVisualization";
import AntigravityCreateFileVisualization from "@/components/AntigravityCreateFileVisualization";
import AIDataAnalyticsEvidencePanel from "@/components/AIDataAnalyticsEvidencePanel";
import PythonForgeLab from "@/components/PythonForgeLab";
import ShipItGameEmbed from "@/components/ShipItGameEmbed";
import CAIOActivityTemplateDownload from "@/components/CAIOActivityTemplateDownload";
import CAIOPathAssessment from "@/components/CAIOPathAssessment";
import CAIOEvidencePanel from "@/components/CAIOEvidencePanel";
import GameDesignDiaryPanel from "@/components/GameDesignDiaryPanel";
import FirstTimeStudentGuide from "@/components/FirstTimeStudentGuide";
import {
  GameDesignActivityCard,
  GameDesignKnowledgeCheck,
  GameDesignVisualization,
} from "@/components/GameDesignStudioTools";
import { parseGuidedMoveLabs, stripGuidedMoveLabs } from "@/lib/cubeMoveLabs";
import { getQuantumVisualizationForModule } from "@/lib/quantumVisualizations";
import { getAIDataAnalyticsVisualizationForModule } from "@/lib/aiDataAnalyticsVisualizations";
import { getAIDataAnalyticsLabForModule } from "@/lib/aiDataAnalyticsLabs";
import { getAntigravityLabForModule } from "@/lib/antigravityLabs";
import { getPythonForgeActivityForModule } from "@/lib/pythonForgeActivities";
import { getPy30ActivityForModule } from "@/lib/py30Activities";
import { getCAIOActivityTemplateForModule } from "@/lib/caioActivityTemplates";
import { getGameDesignInteractionForModule } from "@/lib/gameDesignCourse";
import { isShipItGameLesson } from "@/lib/shipItGame";
import { getVideoPlayback } from "@/lib/embedContent";
import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "wouter";

interface Props {
  params: { slug: string };
}

export default function LearnCourse({ params }: Props) {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [activeModuleId, setActiveModuleId] = useState<number | null>(null);
  const [threadTitle, setThreadTitle] = useState("");
  const [threadBody, setThreadBody] = useState("");
  const [replyBody, setReplyBody] = useState<Record<number, string>>({});
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
  const [readThreadId, setReadThreadId] = useState<number | null>(null);
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [chatMsg, setChatMsg] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [showCertificate, setShowCertificate] = useState(false);
  const [activeTab, setActiveTab] = useState("content");

  const { data: course } = trpc.courses.bySlug.useQuery(params.slug);
  const { data: modules } = trpc.modules.byCourse.useQuery(course?.id ?? 0, {
    enabled: !!course?.id,
  });
  const { data: enrollment } = trpc.enrollments.check.useQuery(
    course?.id ?? 0,
    { enabled: !!course?.id && isAuthenticated }
  );
  const { data: progressData, refetch: refetchProgress } =
    trpc.progress.byCourse.useQuery(course?.id ?? 0, {
      enabled: !!course?.id && isAuthenticated,
    });
  const hasCourseAccess = Boolean(
    enrollment?.enrolled ||
      course?.trainerId === user?.id ||
      user?.role === "admin"
  );
  const { data: threads, refetch: refetchThreads } =
    trpc.discussions.threads.useQuery(course?.id ?? 0, {
      enabled: !!course?.id && hasCourseAccess,
    });
  const { data: replies, refetch: refetchReplies } =
    trpc.discussions.replies.useQuery(activeThreadId ?? 0, {
      enabled: !!activeThreadId,
    });
  const { data: discussionNotifications, refetch: refetchDiscussionNotifications } =
    trpc.discussions.notifications.useQuery(course?.id ?? 0, {
      enabled: !!course?.id && hasCourseAccess,
      refetchInterval: 30000,
    });
  const { data: chatMessages, refetch: refetchChat } =
    trpc.chat.messages.useQuery(course?.id ?? 0, {
      enabled: !!course?.id && hasCourseAccess,
    });
  const requestedModuleId = useMemo(() => {
    const rawModuleId = new URLSearchParams(window.location.search).get(
      "module"
    );
    const parsedModuleId = rawModuleId ? Number(rawModuleId) : null;
    return Number.isSafeInteger(parsedModuleId) ? parsedModuleId : null;
  }, []);

  const activeModule =
    modules?.find(m => m.id === activeModuleId) ?? modules?.[0];
  const readThread = threads?.find(thread => thread.id === readThreadId);
  const canAccessModule = (module: NonNullable<typeof activeModule>) =>
    hasCourseAccess || Boolean(module.isPreview);
  const guidedMoveLabs = parseGuidedMoveLabs(activeModule?.content);
  const lessonContent = activeModule?.content
    ? stripGuidedMoveLabs(activeModule.content)
    : "";
  const quantumVisualization = getQuantumVisualizationForModule(
    course?.slug,
    activeModule?.title
  );
  const aiDataAnalyticsVisualization = getAIDataAnalyticsVisualizationForModule(
    course?.slug,
    activeModule?.title
  );
  const aiDataAnalyticsLab = getAIDataAnalyticsLabForModule(
    course?.slug,
    activeModule?.title
  );
  const antigravityLab = getAntigravityLabForModule(
    course?.slug,
    activeModule?.title
  );
  const pythonForgeActivity = getPythonForgeActivityForModule(
    course?.slug,
    activeModule?.title
  );
  const py30Activity = getPy30ActivityForModule(
    course?.slug,
    activeModule?.title
  );
  const caioActivityTemplate = getCAIOActivityTemplateForModule(
    course?.slug,
    activeModule?.title
  );
  const isCAIOPathAssessmentLesson =
    course?.slug === "chief-ai-officer-caio-4-week-bootcamp" &&
    activeModule?.title?.toLowerCase().includes("choose your path");
  const isCAIOCourse = course?.slug === "chief-ai-officer-caio-4-week-bootcamp";
  const gameDesignInteraction = getGameDesignInteractionForModule(
    course?.slug,
    activeModule?.title
  );
  const isShipItGame = isShipItGameLesson(course?.slug, activeModule?.title);
  const videoSources = activeModule
    ? Array.isArray(activeModule.videoUrls) && activeModule.videoUrls.length > 0
      ? activeModule.videoUrls
      : activeModule.videoUrl
        ? [activeModule.videoUrl]
        : []
    : [];
  const videoPlaybacks = videoSources
    .map(source => getVideoPlayback(source))
    .filter((playback): playback is NonNullable<ReturnType<typeof getVideoPlayback>> => Boolean(playback));

  useEffect(() => {
    if (!modules || modules.length === 0 || activeModuleId) return;
    const requestedModule = requestedModuleId
      ? modules.find(module => module.id === requestedModuleId)
      : undefined;
    setActiveModuleId(requestedModule?.id ?? modules[0].id);
  }, [activeModuleId, modules, requestedModuleId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Poll chat every 5 seconds
  useEffect(() => {
    if (!course?.id || !hasCourseAccess) return;
    const interval = setInterval(() => refetchChat(), 5000);
    return () => clearInterval(interval);
  }, [course?.id, hasCourseAccess]);

  const markComplete = trpc.progress.markComplete.useMutation({
    onSuccess: () => {
      toast.success("Module completed!");
      refetchProgress();
    },
  });
  const saveAnalyticsEvidence = trpc.aiDataAnalyticsEvidence.save.useMutation();

  const createThread = trpc.discussions.createThread.useMutation({
    onSuccess: () => {
      toast.success("Thread posted!");
      setThreadTitle("");
      setThreadBody("");
      refetchThreads();
    },
    onError: e => toast.error(e.message),
  });

  const createReply = trpc.discussions.createReply.useMutation({
    onSuccess: () => {
      toast.success("Reply posted!");
      setReplyBody({});
      setReplyTargetId(null);
      refetchReplies();
      refetchDiscussionNotifications();
    },
    onError: e => toast.error(e.message),
  });

  const markDiscussionNotificationRead = trpc.discussions.markNotificationRead.useMutation({
    onSuccess: () => refetchDiscussionNotifications(),
    onError: e => toast.error(e.message),
  });

  const sendChat = trpc.chat.send.useMutation({
    onSuccess: () => {
      setChatMsg("");
      refetchChat();
    },
    onError: e => toast.error(e.message),
  });

  const createReview = trpc.reviews.create.useMutation({
    onSuccess: () => {
      toast.success("Review submitted!");
      setReviewText("");
    },
    onError: e => toast.error(e.message),
  });

  const isModuleCompleted = (moduleId: number) =>
    progressData?.progress.some(p => p.moduleId === moduleId && p.isCompleted);

  const moduleTypeIcon = (type: string) => {
    if (type === "video") return <Play className="h-4 w-4" />;
    if (type === "assessment") return <ClipboardList className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  const certId = course
    ? `SS-${course.id}-${user?.id ?? 0}-${new Date().getFullYear()}`
    : "";
  const getReplyDepth = (replyId: number) => {
    let depth = 0;
    let current = replies?.find(reply => reply.id === replyId);
    const visited = new Set<number>();
    while (current?.parentReplyId && !visited.has(current.id) && depth < 4) {
      visited.add(current.id);
      depth += 1;
      current = replies?.find(reply => reply.id === current?.parentReplyId);
    }
    return depth;
  };

  if (!course)
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
        </div>
      </div>
    );

  const progressPercent = progressData?.enrollment?.progressPercent ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      {/* Top bar */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4 mr-1" /> Dashboard
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-foreground truncate">
            {course.title}
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <span>{progressPercent}% complete</span>
          <Progress value={progressPercent} className="w-24 h-1.5" />
        </div>
      </div>

      <div
        className="flex flex-1 overflow-hidden"
        style={{ height: "calc(100vh - 120px)" }}
      >
        {/* Sidebar: Module List */}
        <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-border shrink-0">
          <div className="p-4 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Course Content
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {modules?.length ?? 0} lessons
            </p>
          </div>
          <ScrollArea className="flex-1">
            {modules?.map((mod, i) => {
              const completed = isModuleCompleted(mod.id);
              const isActive = mod.id === activeModule?.id;
              const locked = !canAccessModule(mod);
              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveModuleId(mod.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-border/50 transition-colors ${isActive ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-gray-50"} ${locked ? "opacity-65" : ""}`}
                  aria-label={
                    locked
                      ? `${mod.title} is locked. Select to view enrollment options.`
                      : `Open ${mod.title}`
                  }
                >
                  <div
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs ${completed ? "bg-green-100 text-green-600" : isActive ? "bg-primary text-white" : "bg-gray-100 text-gray-500"}`}
                  >
                    {completed ? (
                      <CheckCircle className="h-3.5 w-3.5" />
                    ) : locked ? (
                      <Lock className="h-3 w-3" />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-medium truncate ${isActive ? "text-primary" : "text-foreground"}`}
                    >
                      {mod.title}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize flex items-center gap-1 mt-0.5">
                      {moduleTypeIcon(mod.type)} {mod.type}
                    </p>
                  </div>
                </button>
              );
            })}
          </ScrollArea>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <div className="bg-white border-b border-border px-4">
              <TabsList className="h-10 bg-transparent border-0 gap-0">
                <TabsTrigger
                  value="content"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                >
                  <BookOpen className="h-4 w-4 mr-1.5" /> Content
                </TabsTrigger>
                <TabsTrigger
                  value="discussion"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                >
                  <MessageSquare className="h-4 w-4 mr-1.5" /> Discussion
                </TabsTrigger>
                <TabsTrigger
                  value="chat"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                >
                  <Users className="h-4 w-4 mr-1.5" /> Live Chat
                </TabsTrigger>
                {course.slug === "professional-certificate-game-design" && (
                  <TabsTrigger
                    value="diary"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                  >
                    <BookOpen className="h-4 w-4 mr-1.5" /> Game Diary
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            {/* Content Tab */}
            <TabsContent value="content" className="flex-1 p-6 mt-0">
              {hasCourseAccess && (
                <div className="mx-auto mb-6 max-w-3xl">
                  <FirstTimeStudentGuide
                    courseTitle={course.title}
                    lessonCount={modules?.length}
                    compact
                  />
                </div>
              )}
              {course.slug === "professional-certificate-game-design" && (
                <div className="mx-auto mb-6 flex max-w-3xl flex-col gap-4 rounded-2xl border border-[#2A63BF]/20 bg-gradient-to-r from-[#EEF4FF] to-[#F8FBFF] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-white p-2.5 text-[#2A63BF] shadow-sm" aria-hidden="true">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1e3a6e]">Keep a Game Diary</p>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">
                        Capture design decisions, experiments, evidence, and your next question as you learn.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full shrink-0 border-[#2A63BF]/30 bg-white text-[#2A63BF] hover:bg-[#EEF4FF] sm:w-auto"
                    onClick={() => setActiveTab("diary")}
                  >
                    Open Game Diary <ChevronRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              )}
              {activeModule ? (
                canAccessModule(activeModule) ? (
                  <div className="max-w-3xl mx-auto">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <Badge variant="outline" className="mb-2 capitalize">
                          {activeModule.type}
                        </Badge>
                        <h2 className="text-xl font-bold text-foreground">
                          {activeModule.title}
                        </h2>
                        {(pythonForgeActivity || py30Activity || aiDataAnalyticsLab) && (
                          <div aria-label="Interactive Python Lab below. Embedded Python Analytics Lab below." className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                            Interactive Python Lab below
                          </div>
                        )}
                        {antigravityLab && (
                          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-violet-600/25 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
                            <span className="h-2 w-2 rounded-full bg-violet-500" aria-hidden="true" />
                            Interactive Coding Lab · Embedded Antigravity coding lab below
                          </div>
                        )}
                        {isShipItGame && (
                          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-cyan-600/25 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
                            <span className="h-2 w-2 rounded-full bg-cyan-500" aria-hidden="true" />
                            Interactive Game · Embedded ShipIt game below
                          </div>
                        )}
                      </div>
                      {!isModuleCompleted(activeModule.id) &&
                        hasCourseAccess && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white shrink-0"
                            onClick={() =>
                              markComplete.mutate({
                                moduleId: activeModule.id,
                                courseId: course.id,
                              })
                            }
                            disabled={markComplete.isPending}
                          >
                            <CheckCircle className="h-4 w-4 mr-1.5" /> Mark
                            Complete
                          </Button>
                        )}
                      {!hasCourseAccess && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0 border-primary/30 text-primary hover:bg-primary/5"
                          asChild
                        >
                          <Link href={`/courses/${course.slug}`}>
                            Enroll to track progress{" "}
                            <ChevronRight className="ml-1 h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                      {isModuleCompleted(activeModule.id) && (
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Completed
                        </Badge>
                      )}
                    </div>

                    {/* Video Module */}
                    {activeModule.type === "video" && videoPlaybacks.length > 0 && !isShipItGame && (
                      <div className="mb-6 space-y-4">
                        {videoPlaybacks.map((videoPlayback, index) => (
                          <div key={`${videoPlayback.src}-${index}`} className="overflow-hidden rounded-xl bg-black aspect-video">
                            {videoPlayback.mode === "embed" ? (
                              <iframe
                                src={videoPlayback.src}
                                title={`${videoPlayback.title} ${index + 1}`}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                referrerPolicy="strict-origin-when-cross-origin"
                              />
                            ) : (
                              <video src={videoPlayback.src} controls className="w-full h-full" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Text/Assessment Content */}
                    {lessonContent && (
                      <LessonContent
                        content={lessonContent}
                        title={activeModule.title}
                      />
                    )}

                    {isShipItGame && <ShipItGameEmbed />}

                    {/* Source-authored Cube move cards become interactive step-by-step practice labs. */}
                    {guidedMoveLabs.length > 0 && (
                      <CubeMoveLabs labs={guidedMoveLabs} />
                    )}

                    {/* Source-authored Quantum lessons include their matching interactive visualization. */}
                    {quantumVisualization && (
                      <QuantumVisualizations
                        visualization={quantumVisualization}
                      />
                    )}

                    {/* The AI data analytics curriculum pairs source lessons with standalone interactive workflow visualizations. */}
                    {aiDataAnalyticsVisualization && (
                      <AIDataAnalyticsVisualizations
                        visualization={aiDataAnalyticsVisualization}
                      />
                    )}

                    {/* Every AI Data Analytics lesson includes a browser-run Python exercise. */}
                    {aiDataAnalyticsLab && (
                      <AIDataAnalyticsCodeLab
                        lab={aiDataAnalyticsLab}
                        courseId={course.id}
                        moduleId={activeModule.id}
                        canPersist={hasCourseAccess && isAuthenticated}
                        onLabCompleted={() => markComplete.mutate({ moduleId: activeModule.id, courseId: course.id })}
                      />
                    )}
                    {antigravityLab && (
                      antigravityLab.kind === "setup" ? (
                        <AntigravityTerminalVisualization
                          courseId={course.id}
                          moduleId={activeModule.id}
                          canPersist={hasCourseAccess && isAuthenticated}
                        />
                      ) : null
                    )}
                    {antigravityLab?.kind === "html" && (
                      <AntigravityCreateFileVisualization />
                    )}
                    {antigravityLab && (
                      <AntigravityWebLab
                        lab={antigravityLab}
                        canPersist={hasCourseAccess && isAuthenticated}
                        onLabCompleted={() => {
                          if (hasCourseAccess) {
                            markComplete.mutate({ moduleId: activeModule.id, courseId: course.id });
                          }
                        }}
                      />
                    )}
                    {course.slug === "ai-in-data-analytics" && activeModule && (
                      <AIDataAnalyticsEvidencePanel
                        courseId={course.id}
                        moduleId={activeModule.id}
                        moduleTitle={activeModule.title}
                        isCapstone={aiDataAnalyticsLab?.id === "capstone"}
                        canPersist={hasCourseAccess && isAuthenticated}
                      />
                    )}

                    {/* Weekly CAIO action workbooks turn each week's reflection into a saved evidence artifact. */}
                    {caioActivityTemplate && (
                      <CAIOActivityTemplateDownload
                        template={caioActivityTemplate}
                      />
                    )}

                    {isCAIOCourse && activeModule && (
                      <CAIOEvidencePanel
                        courseId={course.id}
                        moduleId={activeModule.id}
                        moduleTitle={activeModule.title}
                        actionPrompt={caioActivityTemplate?.actionAssignment}
                        canPersist={hasCourseAccess && isAuthenticated}
                      />
                    )}

                    {isCAIOPathAssessmentLesson && activeModule && (
                      <CAIOPathAssessment
                        courseId={course.id}
                        moduleId={activeModule.id}
                        learnerName={user?.name ?? "Learner"}
                        canPersist={hasCourseAccess}
                      />
                    )}

                    {gameDesignInteraction && (
                      <>
                        <GameDesignActivityCard
                          activity={gameDesignInteraction.activity}
                          onWriteDiary={
                            course.slug === "professional-certificate-game-design"
                              ? () => setActiveTab("diary")
                              : undefined
                          }
                        />
                        <GameDesignVisualization
                          visualizationKey={gameDesignInteraction.visualizationKey}
                        />
                        <GameDesignKnowledgeCheck
                          questions={gameDesignInteraction.knowledgeCheck}
                          courseId={course.id}
                          moduleId={activeModule.id}
                          canPersist={hasCourseAccess && isAuthenticated}
                        />
                        <div className="mt-6 rounded-xl border border-[#58a6ff]/25 bg-[#EEF4FF]/50 p-5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#1e3a6e]">
                            <BookOpen className="h-4 w-4 text-[#2A63BF]" /> Reflection prompt
                          </div>
                          <p className="mt-2 text-sm leading-6 text-foreground">
                            {gameDesignInteraction.reflectionPrompt}
                          </p>
                          {hasCourseAccess && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="mt-3 border-[#2A63BF]/30 text-[#2A63BF] hover:bg-[#EEF4FF]"
                              onClick={() => setActiveTab("diary")}
                            >
                              Write in Game Diary <ChevronRight className="ml-1.5 h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </>
                    )}

                    {/* Assessment */}
                    {activeModule.type === "assessment" &&
                      activeModule.assessmentData &&
                      (hasCourseAccess ? (
                        <AssessmentViewer
                          moduleId={activeModule.id}
                          courseId={course.id}
                          assessmentData={activeModule.assessmentData as any}
                          isCompleted={!!isModuleCompleted(activeModule.id)}
                          onComplete={(score, passed) => {
                            if (course.slug === "ai-in-data-analytics" && hasCourseAccess) {
                              void saveAnalyticsEvidence.mutateAsync({
                                courseId: course.id,
                                moduleId: activeModule.id,
                                evidenceType: "knowledge_check",
                                content: `Knowledge check completed for ${activeModule.title}.`,
                                score,
                                total: 100,
                                passed,
                              });
                            }
                            if (!passed) {
                              toast.error(
                                "Reach the passing score to complete this assessment."
                              );
                              return;
                            }
                            markComplete.mutate({
                              moduleId: activeModule.id,
                              courseId: course.id,
                              assessmentScore: score,
                              assessmentPassed: passed,
                            });
                          }}
                        />
                      ) : (
                        <div className="mt-5 rounded-xl border border-primary/15 bg-primary/5 p-5 text-center">
                          <Lock className="mx-auto h-5 w-5 text-primary" />
                          <p className="mt-2 text-sm font-semibold text-foreground">
                            Enroll to complete this knowledge check
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Enrollment unlocks assessments and records your
                            progress.
                          </p>
                        </div>
                      ))}

                    {/* Embedded Python labs are intentionally placed at the bottom of lesson content. */}
                    {(pythonForgeActivity || py30Activity) && (
                      <PythonForgeLab
                        activity={pythonForgeActivity ?? py30Activity!}
                        courseId={course.id}
                        moduleId={activeModule.id}
                        canPersist={hasCourseAccess && isAuthenticated}
                        onLabCompleted={() => {
                          if (hasCourseAccess && isAuthenticated) {
                            markComplete.mutate({ moduleId: activeModule.id, courseId: course.id });
                          }
                        }}
                      />
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between mt-6">
                      {modules &&
                        modules.findIndex(m => m.id === activeModule.id) >
                          0 && (
                          <Button
                            variant="outline"
                            onClick={() => {
                              const idx = modules.findIndex(
                                m => m.id === activeModule.id
                              );
                              setActiveModuleId(modules[idx - 1].id);
                            }}
                          >
                            ← Previous
                          </Button>
                        )}
                      <div className="flex-1" />
                      {modules &&
                        modules.findIndex(m => m.id === activeModule.id) <
                          modules.length - 1 && (
                          <Button
                            className="bg-primary hover:bg-primary/90 text-white"
                            onClick={() => {
                              const idx = modules.findIndex(
                                m => m.id === activeModule.id
                              );
                              setActiveModuleId(modules[idx + 1].id);
                            }}
                          >
                            Next <ChevronRight className="ml-1 h-4 w-4" />
                          </Button>
                        )}
                    </div>

                    {/* Certificate + Review section (after completion) */}
                    {progressPercent === 100 && (
                      <div className="mt-6 bg-gradient-to-r from-[#2A63BF]/10 to-[#F5B942]/10 rounded-xl border border-[#F5B942]/30 p-6 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Award className="h-6 w-6 text-[#F5B942]" />
                          <h3 className="text-lg font-bold text-foreground">
                            Congratulations! You've completed this course!
                          </h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                          Your certificate of completion is ready to download.
                        </p>
                        <Button
                          className="bg-[#2A63BF] hover:bg-[#2A63BF]/90 text-white px-8 py-2.5 text-sm font-semibold shadow-lg"
                          onClick={() => setShowCertificate(true)}
                        >
                          <Award className="h-4 w-4 mr-2" /> Claim Your
                          Certificate
                        </Button>
                      </div>
                    )}
                    {progressPercent === 100 && (
                      <div className="mt-8 bg-white rounded-xl border border-border p-6">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                          <Star className="h-5 w-5 text-yellow-500" /> Leave a
                          Review
                        </h3>
                        <div className="flex gap-1 mb-3">
                          {[1, 2, 3, 4, 5].map(r => (
                            <button key={r} onClick={() => setReviewRating(r)}>
                              <Star
                                className={`h-6 w-6 transition-colors ${r <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                              />
                            </button>
                          ))}
                        </div>
                        <Textarea
                          placeholder="Share your experience..."
                          value={reviewText}
                          onChange={e => setReviewText(e.target.value)}
                          className="mb-3"
                          rows={3}
                        />
                        <Button
                          size="sm"
                          onClick={() =>
                            createReview.mutate({
                              courseId: course.id,
                              rating: reviewRating,
                              review: reviewText,
                            })
                          }
                          disabled={createReview.isPending}
                        >
                          Submit Review
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-w-xl mx-auto rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/5 via-white to-[#F5B942]/10 p-8 sm:p-10 text-center shadow-sm">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
                      <Lock className="h-6 w-6" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      Course lesson locked
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-foreground">
                      Enroll to continue learning
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      This lesson is part of the full course experience. You can
                      explore the preview lessons, then enroll to unlock the
                      remaining curriculum, progress tracking, discussion, and
                      live chat.
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                      <Button
                        asChild
                        className="bg-primary text-white hover:bg-primary/90"
                      >
                        <Link href={`/courses/${course.slug}`}>
                          View Course & Enroll{" "}
                          <ChevronRight className="ml-1.5 h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          const firstPreview = modules?.find(
                            module => module.isPreview
                          );
                          if (firstPreview) setActiveModuleId(firstPreview.id);
                        }}
                      >
                        Return to Preview
                      </Button>
                    </div>
                  </div>
                )
              ) : (
                <div className="flex items-center justify-center h-64">
                  <p className="text-muted-foreground">
                    Select a module to start learning
                  </p>
                </div>
              )}
            </TabsContent>

            {course.slug === "professional-certificate-game-design" && (
              <TabsContent value="diary" className="flex-1 overflow-y-auto p-6 mt-0">
                <GameDesignDiaryPanel
                  courseId={course.id}
                  learnerName={user?.name?.trim() || user?.email?.split("@")[0]?.trim() || "Learner"}
                  moduleId={activeModule?.id}
                  moduleTitle={activeModule?.title}
                  reflectionPrompt={gameDesignInteraction?.reflectionPrompt}
                  canWrite={hasCourseAccess}
                />
              </TabsContent>
            )}

            {/* Discussion Tab */}
            <TabsContent value="discussion" className="flex-1 p-6 mt-0">
              {hasCourseAccess ? (
                <div className="max-w-3xl mx-auto space-y-6">
                  {discussionNotifications && discussionNotifications.length > 0 && (
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                        <Bell className="h-4 w-4" /> Instructor responses
                      </div>
                      <div className="space-y-2">
                        {discussionNotifications.slice(0, 5).map(notification => (
                          <button
                            key={notification.id}
                            type="button"
                            className={`w-full rounded-lg border p-3 text-left transition hover:border-primary/50 ${notification.isRead ? "border-border bg-white" : "border-primary/30 bg-white shadow-sm"}`}
                            onClick={() => {
                              setActiveThreadId(notification.threadId);
                              if (!notification.isRead) markDiscussionNotificationRead.mutate(notification.id);
                            }}
                          >
                            <p className="text-sm font-medium text-foreground">{notification.title}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{notification.body}</p>
                            <p className="mt-1 text-[11px] text-muted-foreground">{new Date(notification.createdAt).toLocaleString()} · {notification.isRead ? "Read" : "New"}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* New Thread */}
                  <div className="bg-white rounded-xl border border-border p-5">
                    <h3 className="font-semibold mb-3">Start a Discussion</h3>
                    <input
                      type="text"
                      placeholder="Thread title..."
                      value={threadTitle}
                      onChange={e => setThreadTitle(e.target.value)}
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <Textarea
                      placeholder="Describe your question or topic..."
                      value={threadBody}
                      onChange={e => setThreadBody(e.target.value)}
                      rows={3}
                      className="mb-2"
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        createThread.mutate({
                          courseId: course.id,
                          title: threadTitle,
                          body: threadBody,
                        })
                      }
                      disabled={
                        createThread.isPending || !threadTitle || !threadBody
                      }
                    >
                      Post Thread
                    </Button>
                  </div>

                  {/* Threads */}
                  {threads?.map(thread => (
                    <div
                      key={thread.id}
                      className="bg-white rounded-xl border border-border overflow-hidden"
                    >
                      <div
                        className="p-5 cursor-pointer hover:bg-gray-50"
                        onClick={() => {
                          setReplyTargetId(null);
                          setActiveThreadId(activeThreadId === thread.id ? null : thread.id);
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            {thread.isPinned && (
                              <Badge className="mb-1 bg-yellow-100 text-yellow-700 border-yellow-200 text-xs">
                                📌 Pinned
                              </Badge>
                            )}
                            <h4 className="font-semibold text-foreground">
                              {thread.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {thread.body}
                            </p>
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              className="mt-1 h-auto px-0 text-primary"
                              onClick={event => {
                                event.stopPropagation();
                                setReadThreadId(thread.id);
                              }}
                              aria-label={`Read the full post: ${thread.title}`}
                            >
                              Read full post
                            </Button>
                          </div>
                          <Badge variant="outline" className="shrink-0 text-xs">
                            {thread.replyCount} replies
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          by {thread.userName} ·{" "}
                          {new Date(thread.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {activeThreadId === thread.id && (
                        <div className="border-t border-border bg-gray-50 p-4 space-y-3">
                          {replies?.map(reply => (
                            <div
                              key={reply.id}
                              className={`bg-white rounded-lg border border-border p-3 ${reply.parentReplyId ? "border-l-4 border-l-primary/40" : ""}`}
                              style={{ marginLeft: `${getReplyDepth(reply.id) * 24}px` }}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                                  {reply.userName?.[0]?.toUpperCase() ?? "U"}
                                </div>
                                <span className="text-xs font-medium">
                                  {reply.userName}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(
                                    reply.createdAt
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm text-foreground">
                                {reply.body}
                              </p>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="mt-2 h-7 px-2 text-xs text-primary"
                                onClick={() => setReplyTargetId(reply.id)}
                              >
                                <Reply className="mr-1 h-3.5 w-3.5" /> Reply
                              </Button>
                            </div>
                          ))}
                          {replyTargetId && (
                            <p className="text-xs text-muted-foreground">
                              Replying to a thread response. <button type="button" className="font-medium text-primary underline" onClick={() => setReplyTargetId(null)}>Cancel</button>
                            </p>
                          )}
                          <div className="flex gap-2">
                            <Textarea
                              placeholder={replyTargetId ? "Write a threaded reply..." : "Write a reply..."}
                              value={replyBody[thread.id] ?? ""}
                              onChange={e =>
                                setReplyBody(prev => ({
                                  ...prev,
                                  [thread.id]: e.target.value,
                                }))
                              }
                              rows={2}
                              className="flex-1 text-sm"
                            />
                            <Button
                              size="sm"
                              onClick={() =>
                                createReply.mutate({
                                  threadId: thread.id,
                                  courseId: course.id,
                                  parentReplyId: replyTargetId,
                                  body: replyBody[thread.id] ?? "",
                                })
                              }
                              disabled={!replyBody[thread.id]}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  <Dialog
                    open={readThreadId !== null}
                    onOpenChange={open => {
                      if (!open) setReadThreadId(null);
                    }}
                  >
                    <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                      {readThread && (
                        <DialogHeader>
                          <DialogTitle className="pr-8 text-left">
                            {readThread.title}
                          </DialogTitle>
                          <DialogDescription className="text-left">
                            Posted by {readThread.userName} ·{" "}
                            {new Date(readThread.createdAt).toLocaleDateString()} ·{" "}
                            {readThread.replyCount} replies
                          </DialogDescription>
                          <div className="mt-4 whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/30 p-4 text-left text-sm leading-7 text-foreground">
                            {readThread.body}
                          </div>
                        </DialogHeader>
                      )}
                    </DialogContent>
                  </Dialog>

                  {(!threads || threads.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                      <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p>No discussions yet. Start the first one!</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-w-xl mx-auto mt-8 rounded-2xl border border-primary/15 bg-white p-8 text-center shadow-sm">
                  <MessageSquare className="mx-auto h-10 w-10 text-primary/50" />
                  <h3 className="mt-4 text-xl font-bold text-foreground">
                    Join the course discussion
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Enrollment gives you access to learner questions, instructor
                    guidance, and peer conversations for this course.
                  </p>
                  <Button
                    className="mt-5 bg-primary text-white hover:bg-primary/90"
                    asChild
                  >
                    <Link href={`/courses/${course.slug}`}>
                      View Course & Enroll{" "}
                      <ChevronRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Chat Tab */}
            <TabsContent value="chat" className="flex-1 flex flex-col mt-0">
              {hasCourseAccess ? (
                <>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {chatMessages?.map(msg => {
                      const isMe = msg.userId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-2 ${isMe ? "flex-row-reverse" : ""}`}
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${isMe ? "bg-primary" : "bg-gray-400"}`}
                          >
                            {msg.userName?.[0]?.toUpperCase() ?? "U"}
                          </div>
                          <div
                            className={`max-w-xs lg:max-w-md ${isMe ? "items-end" : "items-start"} flex flex-col`}
                          >
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span className="text-xs text-muted-foreground">
                                {isMe ? "You" : msg.userName}
                              </span>
                              {(msg.userRole === "trainer" ||
                                msg.userRole === "admin") && (
                                <Badge className="text-xs py-0 px-1 bg-primary/10 text-primary border-primary/20">
                                  {msg.userRole}
                                </Badge>
                              )}
                            </div>
                            <div
                              className={`rounded-2xl px-3 py-2 text-sm ${isMe ? "bg-primary text-white rounded-tr-sm" : "bg-white border border-border rounded-tl-sm"}`}
                            >
                              {msg.message}
                            </div>
                            <span className="text-xs text-muted-foreground mt-0.5">
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {(!chatMessages || chatMessages.length === 0) && (
                      <div className="text-center py-12 text-muted-foreground">
                        <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                        <p>No messages yet. Say hello!</p>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="border-t border-border bg-white p-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMsg}
                      onChange={e => setChatMsg(e.target.value)}
                      onKeyDown={e => {
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey &&
                          chatMsg.trim()
                        ) {
                          e.preventDefault();
                          sendChat.mutate({
                            courseId: course.id,
                            message: chatMsg.trim(),
                          });
                        }
                      }}
                      className="flex-1 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <Button
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-white"
                      onClick={() => {
                        if (chatMsg.trim())
                          sendChat.mutate({
                            courseId: course.id,
                            message: chatMsg.trim(),
                          });
                      }}
                      disabled={sendChat.isPending || !chatMsg.trim()}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="m-auto max-w-xl rounded-2xl border border-primary/15 bg-white p-8 text-center shadow-sm">
                  <Users className="mx-auto h-10 w-10 text-primary/50" />
                  <h3 className="mt-4 text-xl font-bold text-foreground">
                    Live chat is available to enrolled learners
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Enroll to exchange ideas with fellow learners and connect
                    with your course community.
                  </p>
                  <Button
                    className="mt-5 bg-primary text-white hover:bg-primary/90"
                    asChild
                  >
                    <Link href={`/courses/${course.slug}`}>
                      View Course & Enroll{" "}
                      <ChevronRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Certificate Modal */}
      {showCertificate && (
        <CourseCertificate
          open={showCertificate}
          onClose={() => setShowCertificate(false)}
          learnerName={user?.name?.trim() || user?.email?.split("@")[0]?.trim() || "Learner"}
          courseTitle={course.title}
          completionDate={new Date()}
          certificateId={certId}
        />
      )}
    </div>
  );
}
