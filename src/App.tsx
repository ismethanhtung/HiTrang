import { BugImageInput } from "./components/BugImage";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quiz, Submission, User } from "./types";
import { INITIAL_QUIZZES, INITIAL_SUBMISSIONS } from "./data";
import Topbar from "./components/Topbar";
import LandingPage from "./components/LandingPage";
import Auth from "./components/Auth";
import StudentDashboard from "./components/StudentDashboard";
import AdminDashboard from "./components/AdminDashboard";
import type { AdminTab } from "./components/AdminPanel";
import SettingsView from "./components/SettingsView";
import Footer from "./components/Footer";

// Lazy-load heavy or rarely used routes for fast initial page loads and minimal bundle size on mobile
const AdminPanel = React.lazy(() => import("./components/AdminPanel"));
const GoogleCallback = React.lazy(() => import("./components/GoogleCallback"));
const ResetPasswordView = React.lazy(() => import("./components/ResetPasswordView"));
const PdfViewerPage = React.lazy(() => import("./components/PdfViewerPage"));
const OilMotionTestPage = React.lazy(() => import("./components/OilMotionTestPage"));
import {
    getCurrentUser,
    signOutUser,
    getQuizzes,
    getSubmissions,
    deleteQuiz,
    createSubmission,
    getAnyActiveAttempt,
    initializeSession,
    getOverallLeaderboard,
    submitBugReport,
} from "./lib/supabaseService";
import GradeView from "./components/GradeView";
import LeaderboardView from "./components/LeaderboardView";
import ScheduleView from "./components/ScheduleView";
import {
    HelpCircle,
    X,
    AlertCircle,
    CheckCircle2,
    RefreshCw,
    ArrowRight,
} from "lucide-react";

export default function App() {
    // 1. Theme Management (Light, Dark, or System)
    const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
        const saved = localStorage.getItem("hitrang_theme");
        if (saved === "dark" || saved === "light" || saved === "system") {
            return saved;
        }
        return "light";
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === "system") {
            const systemPrefersDark = window.matchMedia(
                "(prefers-color-scheme: dark)",
            ).matches;
            if (systemPrefersDark) {
                root.classList.add("dark");
            } else {
                root.classList.remove("dark");
            }

            const listener = (e: MediaQueryListEvent) => {
                if (e.matches) {
                    root.classList.add("dark");
                } else {
                    root.classList.remove("dark");
                }
            };
            const mediaQuery = window.matchMedia(
                "(prefers-color-scheme: dark)",
            );
            mediaQuery.addEventListener("change", listener);
            return () => mediaQuery.removeEventListener("change", listener);
        } else if (theme === "dark") {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
        localStorage.setItem("hitrang_theme", theme);
    }, [theme]);

    // 2. Navigation & Route States
    const [currentPath, setCurrentPath] = useState<string>(() => {
        return window.location.pathname + window.location.search;
    });

    const matchRoute = (path: string) => {
        const cleanPath = path.split("?")[0];
        if (cleanPath === "/") return { route: "home" };
        if (cleanPath === "/auth/google/callback")
            return { route: "google-callback" };
        if (cleanPath === "/settings" || cleanPath === "/profile")
            return { route: "settings", tab: "profile" };
        if (cleanPath === "/security")
            return { route: "settings", tab: "security" };
        if (cleanPath === "/appearance" || cleanPath === "/theme")
            return { route: "settings", tab: "appearance" };
        if (cleanPath === "/history")
            return { route: "settings", tab: "history" };
        if (cleanPath === "/notifications" || cleanPath === "/noti")
            return { route: "settings", tab: "notifications" };
        if (cleanPath === "/trang" || cleanPath === "/teacher")
            return { route: "teacher" };
        if (cleanPath === "/admin" || cleanPath.startsWith("/admin/")) {
            const rawSub = cleanPath.replace(/^\/admin\/?/, "");
            let tab = rawSub || "plans";
            if (tab === "users" || tab === "accounts") tab = "plans";
            if (tab === "students") tab = "stats-students";
            if (tab === "submission" || tab === "attempts" || tab === "bainop") tab = "submissions";
            if (tab === "server" || tab === "ec2" || tab === "metrics" || tab === "infrastructure") tab = "system";
            return { route: "admin", tab };
        }
        if (cleanPath === "/leaderboard") return { route: "leaderboard" };
        if (cleanPath === "/lich" || cleanPath === "/schedule")
            return { route: "schedule" };
        if (cleanPath === "/reset-password")
            return { route: "reset-password" };
        if (cleanPath === "/pdf")
            return { route: "pdf" };

        const gradeMatch = cleanPath.match(/^\/grade\/([a-zA-Z0-9_-]+)$/);
        if (gradeMatch) return { route: "grade", gradeId: gradeMatch[1] };

        const quizMatch = cleanPath.match(/^\/quiz\/([a-zA-Z0-9_-]+)$/);
        if (quizMatch) return { route: "quiz", quizId: quizMatch[1] };

        const resultMatch = cleanPath.match(/^\/result\/([a-zA-Z0-9_-]+)$/);
        if (resultMatch) return { route: "result", subId: resultMatch[1] };

        if (cleanPath === "/oil-test") return { route: "oil-test" };

        return { route: "home" };
    };

    const routeInfo = matchRoute(currentPath);
    const activeQuizId = routeInfo.route === "quiz" ? routeInfo.quizId : null;
    const reviewSubmissionId =
        routeInfo.route === "result" ? routeInfo.subId : null;
    const selectedGrade =
        routeInfo.route === "grade" ? routeInfo.gradeId : null;
    const isTakingOrReviewing =
        routeInfo.route === "quiz" || routeInfo.route === "result";

    // Auth modal state
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");
    const [authPrefillUsername, setAuthPrefillUsername] = useState<string>("");

    const [isMobileScreen, setIsMobileScreen] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth < 640 : false,
    );

    useEffect(() => {
        const handleResize = () => {
            setIsMobileScreen(window.innerWidth < 640);
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Helper to calculate mobile tab index for smooth directional slide transitions
    const getMobileTabInfo = (
        path: string,
        route: string,
        grade: string | null,
        takingOrReviewing: boolean,
    ) => {
        if (takingOrReviewing) return { key: "quiz", index: -1 };
        if (route === "pdf" || path === "/pdf") {
            return { key: "pdf", index: -1 };
        }
        if (
            route === "admin" ||
            path.startsWith("/admin") ||
            path === "/trang" ||
            path === "/teacher"
        ) {
            return { key: "admin", index: -1 };
        }
        if (path === "/notifications" || path === "/noti") {
            return { key: "notifications", index: 4 };
        }
        if (
            path === "/settings" ||
            path === "/profile" ||
            path === "/security" ||
            path === "/appearance" ||
            path === "/theme" ||
            path === "/history"
        ) {
            return { key: "settings", index: 5 };
        }
        if (route === "leaderboard" || path === "/leaderboard") {
            return { key: "leaderboard", index: 3 };
        }
        if (route === "schedule" || path === "/schedule" || path === "/lich") {
            return { key: "schedule", index: 2 };
        }
        if (grade || path.startsWith("/grade/")) {
            return { key: `grade-${grade || "list"}`, index: 1 };
        }
        return { key: "home", index: 0 };
    };

    const currentTabInfo = getMobileTabInfo(
        currentPath,
        routeInfo.route,
        selectedGrade,
        isTakingOrReviewing,
    );

    const prevTabIndexRef = useRef(currentTabInfo.index);
    const [tabDirection, setTabDirection] = useState<number>(0);

    useEffect(() => {
        const prev = prevTabIndexRef.current;
        const curr = currentTabInfo.index;
        if (prev !== -1 && curr !== -1 && prev !== curr) {
            setTabDirection(curr > prev ? 1 : -1);
        } else {
            setTabDirection(0);
        }
        prevTabIndexRef.current = curr;
    }, [currentTabInfo.index, currentTabInfo.key]);

    const tabVariants = {
        enter: (dir: number) => ({
            x: isMobileScreen ? (dir > 0 ? 32 : dir < 0 ? -32 : 0) : 0,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (dir: number) => ({
            x: isMobileScreen ? (dir > 0 ? -32 : dir < 0 ? 32 : 0) : 0,
            opacity: 0,
        }),
    };

    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [prefetchedLeaderboard, setPrefetchedLeaderboard] = useState<
        any[] | null
    >(null);
    const [loading, setLoading] = useState(true);
    const [loadTimeMs, setLoadTimeMs] = useState<number | null>(null);

    // User Session State
    const [user, setUser] = useState<User | null>(() => {
        const token = localStorage.getItem("hitrang_token");
        const saved = localStorage.getItem("hvt_user");
        if (!token || !saved) {
            localStorage.removeItem("hvt_user");
            return null;
        }
        try {
            return JSON.parse(saved);
        } catch {
            localStorage.removeItem("hvt_user");
            return null;
        }
    });

    const filteredQuizzes = quizzes;

    const [activeTab, setActiveTab] = useState<string>("student-dashboard");
    const [isTakingQuiz, setIsTakingQuiz] = useState(false);
    const [ongoingAttempt, setOngoingAttempt] = useState<any | null>(null);
    const [isOngoingAttemptDismissed, setIsOngoingAttemptDismissed] =
        useState(false);
    const [isSupportDismissed, setIsSupportDismissed] =
        useState<boolean>(false);
    const [globalContactModalOpen, setGlobalContactModalOpen] =
        useState<boolean>(false);
    const [globalBugModalOpen, setGlobalBugModalOpen] =
        useState<boolean>(false);
    const [bugTitle, setBugTitle] = useState<string>("");
    const [bugSenderName, setBugSenderName] = useState<string>("");
    const [bugContent, setBugContent] = useState<string>("");
    const [bugImage, setBugImage] = useState<File | null>(null);
    const [sendingBug, setSendingBug] = useState(false);
    const [bugSubmitted, setBugSubmitted] = useState<boolean>(false);
    const [settingsInitialTab, setSettingsInitialTab] = useState<
        "profile" | "history" | "notifications"
    >("profile");

    const confirmNavigation = () => {
        if (isTakingQuiz) {
            return window.confirm("Bạn đang trong bài thi. Bạn có chắc chắn muốn rời khỏi?");
        }
        return true;
    };

    useEffect(() => {
        localStorage.setItem("hvt_submissions", JSON.stringify(submissions));
    }, [submissions]);

    useEffect(() => {
        if (user) {
            localStorage.setItem("hvt_user", JSON.stringify(user));
            setBugSenderName(user.name);
        } else {
            localStorage.removeItem("hvt_user");
            setBugSenderName("");
        }
    }, [user]);

    // Global listener for session expiration triggered by 401 API responses
    useEffect(() => {
        const handleSessionExpired = () => {
            setUser(null);
            localStorage.removeItem("hvt_user");
            localStorage.removeItem("hitrang_token");
            localStorage.removeItem("hvt_submissions");
            if (window.location.pathname.startsWith("/admin")) {
                window.history.pushState(null, "", "/");
                setCurrentPath("/");
            }
        };
        window.addEventListener("hitrang:session-expired", handleSessionExpired);
        return () => {
            window.removeEventListener("hitrang:session-expired", handleSessionExpired);
        };
    }, []);

    // Dynamic Page Title for browser tab
    useEffect(() => {
        const baseTitle = "HiTrang";
        let pageTitle = "";

        switch (routeInfo.route) {
            case "home":
                if (!user) {
                    pageTitle = "HiTrang - Học Toán & Luyện đề cùng Cô Trang";
                } else if (activeTab === "student-quizzes") {
                    pageTitle = "Danh sách đề thi";
                } else if (activeTab === "student-results") {
                    pageTitle = "Học bạ của tôi";
                } else {
                    pageTitle = "Bảng điều khiển";
                }
                break;
            case "grade":
                pageTitle = `Khối ${routeInfo.gradeId}`;
                break;
            case "quiz": {
                const targetQuiz = quizzes.find(
                    (q) => q.id === routeInfo.quizId,
                );
                pageTitle = targetQuiz
                    ? `Làm bài: ${targetQuiz.title}`
                    : "Làm bài thi";
                break;
            }
            case "result": {
                const targetSub = submissions.find(
                    (s) => s.id === routeInfo.subId,
                );
                pageTitle = targetSub
                    ? `Kết quả: ${targetSub.quizTitle}`
                    : "Kết quả bài làm";
                break;
            }
            case "leaderboard":
                pageTitle = "Bảng xếp hạng";
                break;
            case "pdf":
                pageTitle = "Xem tài liệu PDF";
                break;
            case "schedule":
                pageTitle = "Lịch học & Sự kiện";
                break;
            case "teacher":
                pageTitle = "Cô Huyền Trang";
                break;
            case "settings":
                if (routeInfo.tab === "security") {
                    pageTitle = "Bảo mật tài khoản";
                } else if (routeInfo.tab === "appearance") {
                    pageTitle = "Tùy chỉnh giao diện";
                } else if (routeInfo.tab === "history") {
                    pageTitle = "Lịch sử bài làm";
                } else if (routeInfo.tab === "notifications") {
                    pageTitle = "Thông báo hệ thống";
                } else {
                    pageTitle = "Cài đặt tài khoản";
                }
                break;
            case "admin": {
                const tabTitles: Record<string, string> = {
                    plans: "Quản lý gói & tài khoản",
                    "create-quiz": "Tạo đề thi mới",
                    quizzes: "Quản lý đề thi",
                    submissions: "Quản lý bài nộp",
                    "stats-quizzes": "Thống kê đề thi",
                    "stats-students": "Thống kê học sinh",
                    schedule: "Quản lý lịch học",
                    notifications: "Thông báo & Tin nhắn",
                    bugs: "Báo cáo sự cố",
                    "api-monitor": "Giám sát API",
                    backups: "Sao lưu & Dữ liệu",
                    system: "Hạ tầng hệ thống",
                };
                const tabName = tabTitles[routeInfo.tab] || "Quản trị";
                pageTitle = `${tabName} | Admin`;
                break;
            }
            case "reset-password":
                pageTitle = "Đặt lại mật khẩu";
                break;
            case "google-callback":
                pageTitle = "Đang xác thực...";
                break;
            default:
                pageTitle = "HiTrang";
        }

        if (pageTitle === "HiTrang" || pageTitle.startsWith("HiTrang -")) {
            document.title = pageTitle;
        } else {
            document.title = `${pageTitle} | ${baseTitle}`;
        }
    }, [currentPath, routeInfo, quizzes, submissions, activeTab, user]);

    // Check Supabase session and sync saved font on mount
    useEffect(() => {
        const savedFont = localStorage.getItem("hitrang_font_family");
        if (savedFont) {
            const fontMap: Record<string, string> = {
                "plus-jakarta": "'Plus Jakarta Sans', sans-serif",
                "be-vietnam": "'Be Vietnam Pro', sans-serif",
                inter: "'Inter', sans-serif",
                "jetbrains-mono": "'JetBrains Mono', monospace",
            };
            if (fontMap[savedFont]) {
                document.body.style.fontFamily = fontMap[savedFont];
                document.documentElement.style.setProperty(
                    "--font-sans",
                    fontMap[savedFont],
                );
            }
        }

        const fetchInitialData = async () => {
            const startTime = performance.now();
            setLoading(true);
            try {
                // Wait for local session token recovery to load auth headers
                await initializeSession();

                const sessionToken = localStorage.getItem("hitrang_token");
                const savedUserStr = localStorage.getItem("hvt_user");
                let parsedUser: User | null = null;
                if (savedUserStr) {
                    try {
                        parsedUser = JSON.parse(savedUserStr);
                    } catch (e) {}
                }

                if (sessionToken && parsedUser) {
                    const userGrade =
                        parsedUser.role === "student"
                            ? parsedUser.grade || "10"
                            : "10";
                    const isLeaderboardPath =
                        window.location.pathname === "/leaderboard";

                    // Fetch everything in parallel to eliminate network latency bottlenecks
                    if (isLeaderboardPath) {
                        const [
                            dbQuizzes,
                            currentUser,
                            dbSubmissions,
                            dbLeaderboard,
                        ] = await Promise.all([
                            getQuizzes().catch((e) => {
                                console.warn("Lỗi tải đề thi:", e);
                                return [] as Quiz[];
                            }),
                            getCurrentUser(),
                            getSubmissions(
                                parsedUser.role,
                                parsedUser.id,
                            ).catch((e) => {
                                console.warn("Lỗi tải bài nộp:", e);
                                return [] as Submission[];
                            }),
                            getOverallLeaderboard(userGrade).catch((e) => {
                                console.warn("Lỗi tải BXH:", e);
                                return null;
                            }),
                        ]);

                        if (dbQuizzes && dbQuizzes.length > 0) {
                            setQuizzes(dbQuizzes);
                        }
                        if (dbSubmissions && dbSubmissions.length > 0) {
                            setSubmissions(dbSubmissions);
                        }
                        if (dbLeaderboard) {
                            setPrefetchedLeaderboard(dbLeaderboard);
                        }
                        if (localStorage.getItem("hitrang_token") !== sessionToken) return;
                        if (currentUser) {
                            setUser(currentUser);
                            localStorage.setItem(
                                "hvt_user",
                                JSON.stringify(currentUser),
                            );
                            if (currentUser.role === "admin") {
                                setActiveTab("student-dashboard");
                            } else {
                                setActiveTab("student-dashboard");
                            }
                        } else {
                            setUser(null);
                            localStorage.removeItem("hvt_user");
                            localStorage.removeItem("hvt_submissions");
                            if (window.location.pathname.startsWith("/admin")) {
                                window.history.pushState(null, "", "/");
                                setCurrentPath("/");
                            }
                        }
                    } else {
                        const [dbQuizzes, currentUser, dbSubmissions] =
                            await Promise.all([
                                getQuizzes().catch((e) => {
                                    console.warn("Lỗi tải đề thi:", e);
                                    return [] as Quiz[];
                                }),
                                getCurrentUser(),
                                getSubmissions(
                                    parsedUser.role,
                                    parsedUser.id,
                                ).catch((e) => {
                                    console.warn("Lỗi tải bài nộp:", e);
                                    return [] as Submission[];
                                }),
                            ]);

                        if (dbQuizzes && dbQuizzes.length > 0) {
                            setQuizzes(dbQuizzes);
                        }
                        if (dbSubmissions && dbSubmissions.length > 0) {
                            setSubmissions(dbSubmissions);
                        }
                        if (localStorage.getItem("hitrang_token") !== sessionToken) return;
                        if (currentUser) {
                            setUser(currentUser);
                            localStorage.setItem(
                                "hvt_user",
                                JSON.stringify(currentUser),
                            );
                            if (currentUser.role === "admin") {
                                setActiveTab("student-dashboard");
                            } else {
                                setActiveTab("student-dashboard");
                            }
                        } else {
                            setUser(null);
                            localStorage.removeItem("hvt_user");
                            localStorage.removeItem("hvt_submissions");
                            if (window.location.pathname.startsWith("/admin")) {
                                window.history.pushState(null, "", "/");
                                setCurrentPath("/");
                            }
                        }
                    }
                    setLoading(false);
                } else {
                    // Guest user or no session cache: check session and fetch quizzes in parallel
                    const [dbQuizzes, currentUser] = await Promise.all([
                        getQuizzes().catch((e) => {
                            console.warn("Lỗi tải đề thi:", e);
                            return [] as Quiz[];
                        }),
                        getCurrentUser(),
                    ]);

                    if (dbQuizzes && dbQuizzes.length > 0) {
                        setQuizzes(dbQuizzes);
                    }

                    if (localStorage.getItem("hitrang_token") !== sessionToken) return;
                    if (currentUser) {
                        setUser(currentUser);
                        localStorage.setItem(
                            "hvt_user",
                            JSON.stringify(currentUser),
                        );
                        if (currentUser.role === "admin") {
                            setActiveTab("student-dashboard");
                        } else {
                            setActiveTab("student-dashboard");
                        }
                    } else {
                        setUser(null);
                        localStorage.removeItem("hvt_user");
                        localStorage.removeItem("hvt_submissions");
                        if (window.location.pathname.startsWith("/admin")) {
                            window.history.pushState(null, "", "/");
                            setCurrentPath("/");
                        }
                    }
                    setLoading(false);
                }
            } catch (err) {
                console.error("Lỗi khởi tạo dữ liệu:", err);
                setLoading(false);
            } finally {
                const endTime = performance.now();
                setLoadTimeMs(Math.round(endTime - startTime));
            }
        };
        fetchInitialData();
    }, []);
    // Sync URL popstate events
    useEffect(() => {
        const handleUrlChange = () => {
            setCurrentPath(window.location.pathname + window.location.search);
        };

        window.addEventListener("popstate", handleUrlChange);
        return () => window.removeEventListener("popstate", handleUrlChange);
    }, []);

    // Scroll to top on navigation/path change
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentPath]);

    // Periodic check for any ongoing/unfinished attempt
    useEffect(() => {
        if (!user || user.role === "admin") {
            setOngoingAttempt(null);
            return;
        }

        const checkOngoing = async () => {
            try {
                const attempt = await getAnyActiveAttempt();
                setOngoingAttempt(attempt);
            } catch (err) {
                console.warn(
                    "Không thể kiểm tra lượt thi dang dở toàn cục:",
                    err,
                );
            }
        };

        checkOngoing();

        // Check every 12 seconds only when tab is visible
        const interval = setInterval(() => {
            if (!document.hidden) {
                checkOngoing();
            }
        }, 12000);

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                checkOngoing();
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [user, currentPath]);

    // Exit browser fullscreen mode when student stops taking test
    useEffect(() => {
        if (!isTakingQuiz) {
            try {
                if (document.fullscreenElement && document.exitFullscreen) {
                    document.exitFullscreen();
                }
            } catch (err) {
                console.warn("Lỗi khi thoát chế độ toàn màn hình:", err);
            }
        }
    }, [isTakingQuiz]);

    const navigateTo = (path: string, bypassConfirm = false) => {
        if (!bypassConfirm && !confirmNavigation()) return;
        setCurrentPath(path);
        window.history.pushState(null, "", path);
    };

    // Use replaceState so that after quiz submission, pressing Back won't return to the quiz page
    const navigateReplace = (path: string) => {
        setCurrentPath(path);
        window.history.replaceState(null, "", path);
    };

    // State Mutation Handlers
    const handleAddQuiz = (newQuiz: Quiz) => {
        setQuizzes([newQuiz, ...quizzes]);
    };

    const handleUpdateQuiz = (updatedQuiz: Quiz) => {
        setQuizzes((prev) =>
            prev.map((q) => (q.id === updatedQuiz.id ? updatedQuiz : q)),
        );
    };

    const handleDeleteQuiz = async (quizId: string) => {
        try {
            await deleteQuiz(quizId);
            setQuizzes(quizzes.filter((q) => q.id !== quizId));
        } catch (err: any) {
            console.error("Failed to delete quiz:", err);
            alert(`Lỗi khi xóa đề thi: ${err.message}`);
        }
    };

    const handleAddSubmission = (newSub: Submission) => {
        // Tránh gọi API createSubmission trùng lặp vì Trigger DB đã tự động đồng bộ từ exam_attempts sang submissions
        setSubmissions([newSub, ...submissions]);
    };

    const handleReloadSubmissions = async () => {
        try {
            if (!user) return;
            const subs = await getSubmissions(user.role, user.id);
            if (subs) {
                setSubmissions(subs);
            }
        } catch (err) {
            console.error("Lỗi khi tải lại danh sách bài nộp:", err);
        }
    };

    const handleLogin = async (loggedInUser: User) => {
        setUser(loggedInUser);
        setAuthModalOpen(false);
        if (loggedInUser.role === "admin") {
            setActiveTab("student-dashboard");
            navigateTo("/");
        } else {
            setActiveTab("student-dashboard");
            navigateTo("/");
        }
        try {
            setLoading(true);
            const [dbQuizzes, dbSubmissions] = await Promise.all([
                getQuizzes(),
                getSubmissions(loggedInUser.role, loggedInUser.id),
            ]);
            if (dbQuizzes && dbQuizzes.length > 0) {
                setQuizzes(dbQuizzes);
            }
            if (dbSubmissions && dbSubmissions.length > 0) {
                setSubmissions(dbSubmissions);
            }
        } catch (err) {
            console.error("Lỗi khi tải dữ liệu sau đăng nhập:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOutUser();
        } catch (err) {
            console.error("Lỗi khi đăng xuất:", err);
        }
        setUser(null);
        localStorage.removeItem("hvt_user");
        navigateTo("/");
    };

    return (
        <div
            className={`${isTakingOrReviewing ? "h-[100dvh] overflow-hidden" : "min-h-screen pb-16 md:pb-0"} ${!user ? "bg-[#FAF6EE] dark:bg-bg-base" : "bg-[#F9F8F6] dark:bg-bg-base"} text-[#222B38] dark:text-text-primary font-sans antialiased flex flex-col selection:bg-brand-200`}
        >
            {/* TOPBAR NAVIGATION HEADER */}
            {!isTakingQuiz &&
                routeInfo.route !== "oil-test" &&
                (user ? true : routeInfo.route === "schedule" || routeInfo.route === "pdf") && (
                <Topbar
                    user={user}
                    selectedGrade={selectedGrade}
                    quizzes={quizzes}
                    onSelectGrade={(grade, category) => {
                        if (confirmNavigation()) {
                            setActiveTab("student-dashboard");
                            if (grade) {
                                let path = "/grade/" + grade;
                                if (category) {
                                    path +=
                                        "?category=" +
                                        encodeURIComponent(category);
                                }
                                navigateTo(path);
                            } else {
                                navigateTo("/");
                            }
                        }
                    }}
                    onOpenAuth={(mode = "login") => {
                        if (confirmNavigation()) {
                            setAuthMode(mode);
                            setAuthModalOpen(true);
                        }
                    }}
                    onLogout={() => {
                        if (confirmNavigation()) {
                            handleLogout();
                        }
                    }}
                    onNavigateAdmin={() => navigateTo("/admin")}
                    onNavigateHome={() => {
                        if (confirmNavigation()) {
                            setActiveTab("student-dashboard");
                            navigateTo("/");
                        }
                    }}
                    onNavigateSettings={(tab = "profile") => {
                        if (confirmNavigation()) {
                            navigateTo(
                                tab === "notifications"
                                    ? "/notifications"
                                    : tab === "history"
                                      ? "/history"
                                      : tab === "appearance"
                                        ? "/appearance"
                                        : tab === "security"
                                          ? "/security"
                                          : "/settings",
                            );
                        }
                    }}
                    onNavigateLeaderboard={() => {
                        if (confirmNavigation()) {
                            navigateTo("/leaderboard");
                        }
                    }}
                    onNavigateSchedule={() => {
                        if (confirmNavigation()) {
                            navigateTo("/lich");
                        }
                    }}
                    activeTab={activeTab}
                    currentPath={currentPath}
                />
            )}

            {/* AUTH MODAL OVERLAY */}
            <AnimatePresence>
                {authModalOpen && !user && (
                    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            onClick={() => setAuthModalOpen(false)}
                            className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-xs cursor-pointer"
                        />
                        <motion.div
                            initial={
                                isMobileScreen
                                    ? { y: "100%", opacity: 0.8 }
                                    : { opacity: 0, scale: 0.95, y: -6 }
                            }
                            animate={
                                isMobileScreen
                                    ? { y: 0, opacity: 1 }
                                    : { opacity: 1, scale: 1, y: 0 }
                            }
                            exit={
                                isMobileScreen
                                    ? { y: "100%", opacity: 0.5 }
                                    : { opacity: 0, scale: 0.96, y: -6 }
                            }
                            transition={
                                isMobileScreen
                                    ? {
                                          type: "spring",
                                          damping: 30,
                                          stiffness: 340,
                                          mass: 0.85,
                                      }
                                    : {
                                          duration: 0.2,
                                          ease: [0.16, 1, 0.3, 1],
                                      }
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-[420px] bg-bg-base rounded-t-3xl sm:rounded-3xl shadow-2xl border-t sm:border border-slate-200 cursor-default z-10"
                        >
                            {/* Translucent Washi Tape Strip at Top Center (Desktop Note Accent) */}
                            <div
                                className="hidden sm:block absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 rounded-[2px] -rotate-1 pointer-events-none z-30"
                                style={{
                                    backgroundColor: "var(--note-tape-sage)",
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setAuthModalOpen(false)}
                                className="absolute top-4 right-4 bg-white border border-slate-200 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:border-brand-300 p-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center z-20"
                                title="Đóng"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <div className="max-h-[92vh] sm:max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl no-scrollbar">
                                <Auth
                                    onLogin={handleLogin}
                                    initialRole="student"
                                    initialMode={authMode}
                                    initialUsername={authPrefillUsername}
                                    onOpenContactModal={() =>
                                        setGlobalContactModalOpen(true)
                                    }
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* MAIN CONTENT CANVAS */}
            <main
                className={`flex-1 flex flex-col min-w-0 ${isTakingOrReviewing || routeInfo.route === "admin" ? "min-h-0 overflow-hidden" : ""}`}
            >
                <div
                    className={
                        isTakingOrReviewing || routeInfo.route === "admin"
                            ? "flex-1 flex flex-col min-h-0 overflow-hidden"
                            : "flex-1 flex flex-col bg-bg-base"
                    }
                >
                    {/* 1. ADMIN PANEL ROUTE */}
                    {routeInfo.route === "admin" ? (
                        user && user.role === "admin" ? (
                            <React.Suspense
                                fallback={
                                    <div className="flex-1 flex items-center justify-center min-h-[50vh]">
                                        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                }
                            >
                                <AdminPanel
                                    quizzes={quizzes}
                                    submissions={submissions}
                                    onAddQuiz={handleAddQuiz}
                                    onDeleteQuiz={handleDeleteQuiz}
                                    onUpdateQuiz={handleUpdateQuiz}
                                    onReloadSubmissions={handleReloadSubmissions}
                                    initialTab={
                                        (routeInfo.tab || "plans") as AdminTab
                                    }
                                    onTabChange={(tab) => {
                                        const targetPath =
                                            tab === "plans"
                                                ? "/admin"
                                                : `/admin/${tab}`;
                                        window.history.pushState(
                                            null,
                                            "",
                                            targetPath,
                                        );
                                        setCurrentPath(targetPath);
                                    }}
                                />
                            </React.Suspense>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center p-6 bg-bg-base">
                                <div className="w-16 h-16 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mx-auto">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-8 h-8"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286Zm0 13.036h.008v.008H12v-.008Z"
                                        />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
                                    Không có quyền truy cập
                                </h2>
                                <p className="text-xs text-slate-500 max-w-sm">
                                    Bạn không có quyền truy cập vào trang quản
                                    trị. Vui lòng đăng nhập với tài khoản Admin.
                                </p>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => {
                                            setAuthMode("login");
                                            setAuthModalOpen(true);
                                        }}
                                        className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                                    >
                                        Đăng nhập Admin
                                    </button>
                                    <button
                                        onClick={() => navigateTo("/")}
                                        className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
                                    >
                                        Quay lại Trang chủ
                                    </button>
                                </div>
                            </div>
                        )
                    ) : routeInfo.route === "google-callback" ? (
                        <React.Suspense fallback={<div className="min-h-screen" />}>
                            <GoogleCallback
                                onLogin={handleLogin}
                                navigateTo={navigateTo}
                            />
                        </React.Suspense>
                    ) : routeInfo.route === "schedule" && !user ? (
                        <ScheduleView
                            user={user}
                            onNavigate={navigateTo}
                            onOpenContactModal={() =>
                                setGlobalContactModalOpen(true)
                            }
                            onOpenBugModal={() => setGlobalBugModalOpen(true)}
                        />
                    ) : routeInfo.route === "leaderboard" && !user ? (
                        <LeaderboardView
                            user={user}
                            quizzes={quizzes}
                            submissions={submissions}
                            onNavigate={navigateTo}
                            initialData={prefetchedLeaderboard}
                        />
                    ) : routeInfo.route === "pdf" ? (
                        <React.Suspense fallback={<div className="min-h-screen" />}>
                            <PdfViewerPage onNavigate={navigateTo} />
                        </React.Suspense>
                    ) : routeInfo.route === "oil-test" ? (
                        <React.Suspense fallback={<div className="min-h-screen" />}>
                            <OilMotionTestPage onNavigate={navigateTo} />
                        </React.Suspense>
                    ) : routeInfo.route === "reset-password" ? (
                        <React.Suspense fallback={<div className="min-h-screen" />}>
                            <ResetPasswordView
                                onNavigate={navigateTo}
                                onOpenAuth={(mode = "login", prefillUsername) => {
                                    setAuthMode(mode);
                                    if (prefillUsername) {
                                        setAuthPrefillUsername(prefillUsername);
                                    }
                                    setAuthModalOpen(true);
                                }}
                            />
                        </React.Suspense>
                    ) : !user ? (
                        /* 2. UNAUTHENTICATED LANDING PAGE (100% MATCH TO DESIGN IMAGE) */
                        <LandingPage
                            onOpenAuth={(mode = "login") => {
                                setAuthMode(mode);
                                setAuthModalOpen(true);
                            }}
                            onNavigate={navigateTo}
                        />
                    ) : (
                        /* 3. AUTHENTICATED USER DASHBOARD VIEW (TOPBAR BASED) */
                        <div
                            className={`flex-1 bg-transparent flex flex-col ${isTakingOrReviewing ? "min-h-0 overflow-hidden" : ""}`}
                        >
                            {isTakingOrReviewing ? (
                                <StudentDashboard
                                    user={user}
                                    quizzes={filteredQuizzes}
                                    submissions={submissions}
                                    onAddSubmission={
                                        handleAddSubmission
                                    }
                                    activeTab={activeTab}
                                    selectedGrade={selectedGrade}
                                    onSelectGrade={(
                                        grade,
                                        category,
                                    ) => {
                                        if (confirmNavigation()) {
                                            if (grade) {
                                                let path =
                                                    "/grade/" + grade;
                                                if (category) {
                                                    path +=
                                                        "?category=" +
                                                        encodeURIComponent(
                                                            category,
                                                        );
                                                }
                                                navigateTo(path);
                                            } else {
                                                navigateTo("/");
                                            }
                                        }
                                    }}
                                    onQuizStateChange={setIsTakingQuiz}
                                    activeQuizId={activeQuizId}
                                    reviewSubmissionId={
                                        reviewSubmissionId
                                    }
                                    onNavigate={navigateTo}
                                    navigateReplace={navigateReplace}
                                    ongoingAttempt={ongoingAttempt}
                                    loading={loading}
                                    currentPath={currentPath}
                                />
                            ) : (
                                <AnimatePresence mode="wait" custom={tabDirection}>
                                    <motion.div
                                        key={currentTabInfo.key}
                                        custom={tabDirection}
                                        variants={tabVariants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{
                                            type: "tween",
                                            ease: [0.25, 1, 0.5, 1],
                                            duration: isMobileScreen ? 0.22 : 0.15,
                                        }}
                                        className="w-full flex-1 flex flex-col"
                                    >
                                        {(() => {
                                            if (
                                                currentPath === "/settings" ||
                                                currentPath === "/profile" ||
                                                currentPath === "/security" ||
                                                currentPath === "/appearance" ||
                                                currentPath === "/theme" ||
                                                currentPath === "/history" ||
                                                currentPath === "/notifications" ||
                                                currentPath === "/noti"
                                            ) {
                                                return (
                                                    <SettingsView
                                                        user={user}
                                                        onUpdateUser={(updatedUser) =>
                                                            setUser(updatedUser)
                                                        }
                                                        onLogout={handleLogout}
                                                        theme={theme}
                                                        onThemeChange={(newTheme) =>
                                                            setTheme(newTheme)
                                                        }
                                                        submissions={submissions}
                                                        quizzes={quizzes}
                                                        initialTab={
                                                            currentPath ===
                                                                "/notifications" ||
                                                            currentPath === "/noti"
                                                                ? "notifications"
                                                                : currentPath === "/history"
                                                                  ? "history"
                                                                  : currentPath ===
                                                                          "/appearance" ||
                                                                      currentPath ===
                                                                          "/theme"
                                                                    ? "appearance"
                                                                    : currentPath ===
                                                                        "/security"
                                                                      ? "security"
                                                                      : "profile"
                                                        }
                                                        onTabChange={(tab) => {
                                                            const targetPath =
                                                                tab === "notifications"
                                                                    ? "/notifications"
                                                                    : tab === "history"
                                                                      ? "/history"
                                                                      : tab === "appearance"
                                                                        ? "/appearance"
                                                                        : tab === "security"
                                                                          ? "/security"
                                                                          : "/settings";
                                                            window.history.pushState(
                                                                null,
                                                                "",
                                                                targetPath,
                                                            );
                                                            setCurrentPath(targetPath);
                                                        }}
                                                        onNavigate={navigateTo}
                                                    />
                                                );
                                            }

                                            if (
                                                routeInfo.route === "schedule" ||
                                                currentPath === "/schedule" ||
                                                currentPath === "/lich"
                                            ) {
                                                return (
                                                    <ScheduleView
                                                        user={user}
                                                        onNavigate={navigateTo}
                                                        onOpenContactModal={() =>
                                                            setGlobalContactModalOpen(true)
                                                        }
                                                        onOpenBugModal={() =>
                                                            setGlobalBugModalOpen(true)
                                                        }
                                                    />
                                                );
                                            }

                                            if (
                                                routeInfo.route === "leaderboard" ||
                                                currentPath === "/leaderboard"
                                            ) {
                                                return (
                                                    <LeaderboardView
                                                        user={user}
                                                        quizzes={quizzes}
                                                        submissions={submissions}
                                                        onNavigate={navigateTo}
                                                        initialData={prefetchedLeaderboard}
                                                    />
                                                );
                                            }

                                            if (
                                                routeInfo.route === "pdf" ||
                                                currentPath === "/pdf"
                                            ) {
                                                return (
                                                    <React.Suspense
                                                        fallback={
                                                            <div className="min-h-[60vh] flex items-center justify-center text-slate-400 font-sans" />
                                                        }
                                                    >
                                                        <PdfViewerPage
                                                            onNavigate={navigateTo}
                                                        />
                                                    </React.Suspense>
                                                );
                                            }

                                            if (
                                                (user.role === "admin" ||
                                                    currentPath === "/trang" ||
                                                    currentPath === "/teacher") &&
                                                activeTab !== "student-dashboard"
                                            ) {
                                                return (
                                                    <AdminDashboard
                                                        quizzes={quizzes}
                                                        submissions={submissions}
                                                        onAddQuiz={handleAddQuiz}
                                                        onDeleteQuiz={handleDeleteQuiz}
                                                        activeTab={activeTab}
                                                    />
                                                );
                                            }

                                            return (
                                                <StudentDashboard
                                                    user={user}
                                                    quizzes={filteredQuizzes}
                                                    submissions={submissions}
                                                    onAddSubmission={handleAddSubmission}
                                                    activeTab={activeTab}
                                                    selectedGrade={selectedGrade}
                                                    onSelectGrade={(grade, category) => {
                                                        if (confirmNavigation()) {
                                                            if (grade) {
                                                                let path =
                                                                    "/grade/" + grade;
                                                                if (category) {
                                                                    path +=
                                                                        "?category=" +
                                                                        encodeURIComponent(
                                                                            category,
                                                                        );
                                                                }
                                                                navigateTo(path);
                                                            } else {
                                                                navigateTo("/");
                                                            }
                                                        }
                                                    }}
                                                    onQuizStateChange={setIsTakingQuiz}
                                                    activeQuizId={activeQuizId}
                                                    reviewSubmissionId={reviewSubmissionId}
                                                    onNavigate={navigateTo}
                                                    navigateReplace={navigateReplace}
                                                    ongoingAttempt={ongoingAttempt}
                                                    loading={loading}
                                                    currentPath={currentPath}
                                                />
                                            );
                                        })()}
                                    </motion.div>
                                </AnimatePresence>
                            )}
                        </div>
                    )}
                </div>
                {!isTakingOrReviewing &&
                    routeInfo.route !== "admin" &&
                    !currentPath.startsWith("/admin") &&
                    currentPath !== "/trang" &&
                    currentPath !== "/teacher" &&
                    routeInfo.route !== "reset-password" &&
                    routeInfo.route !== "pdf" && (
                        <Footer
                            onSelectGrade={(grade, category) => {
                                setActiveTab("student-dashboard");
                                if (grade) {
                                    let path = "/grade/" + grade;
                                    if (category) {
                                        path +=
                                            "?category=" +
                                            encodeURIComponent(category);
                                    }
                                    navigateTo(path);
                                } else {
                                    navigateTo("/");
                                }
                            }}
                            onNavigate={navigateTo}
                            onOpenContactModal={() =>
                                setGlobalContactModalOpen(true)
                            }
                            onOpenBugModal={() => setGlobalBugModalOpen(true)}
                            onOpenAuth={(mode) => {
                                setAuthMode(mode);
                                setAuthModalOpen(true);
                            }}
                            userLoggedIn={!!user}
                            loadTimeMs={loadTimeMs}
                        />
                    )}
            </main>
            {!isSupportDismissed && (
                <div className="hidden lg:block fixed bottom-4 left-4 z-40 w-46 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 rounded-xl p-3.5 shadow-lg space-y-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-blue-500 dark:text-blue-300">
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                Cần trợ giúp?
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setIsSupportDismissed(true);
                            }}
                            className="text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 transition-colors cursor-pointer flex items-center justify-center p-0.5 rounded-full hover:bg-slate-200/50"
                            title="Đóng"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>

                    {/* Text */}
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-normal font-medium">
                        Báo cáo sự cố hoặc đăng ký học cô Trang{" "}
                        <img
                            src="/icons/sakura.png"
                            alt=""
                            className="w-3 h-3 object-contain inline-block align-text-bottom -mt-0.5 ml-0.5"
                        />
                    </p>

                    {/* Buttons Row - Horizontal */}
                    <div className="flex gap-1.5">
                        <button
                            type="button"
                            onClick={() => setGlobalContactModalOpen(true)}
                            className="flex-1 py-1.5 bg-emerald-50/80 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-md text-[10px] font-bold text-center block transition-colors duration-150 cursor-pointer"
                        >
                            Đăng ký
                        </button>
                        <button
                            type="button"
                            onClick={() => setGlobalBugModalOpen(true)}
                            className="flex-1 py-1.5 bg-rose-50/80 hover:bg-rose-100/80 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border border-rose-100/30 dark:border-rose-900/40 text-rose-655 dark:text-rose-455 rounded-md text-[10px] font-bold text-center block transition-colors duration-150 cursor-pointer"
                        >
                            Có lỗi?
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Unfinished Attempt Widget */}
            {ongoingAttempt &&
                !isOngoingAttemptDismissed &&
                currentPath !== `/quiz/${ongoingAttempt.quiz_id}` && (
                    <div className="fixed bottom-6 right-6 z-40 w-48 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-blue-100 dark:border-blue-900 rounded-xl p-3 shadow-lg space-y-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-blue-500 dark:text-blue-400 font-extrabold">
                                <span className="text-[10px] font-bold uppercase tracking-wider">
                                    Bài thi chưa nộp!
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsOngoingAttemptDismissed(true);
                                }}
                                className="text-slate-400 hover:text-slate-655 transition-colors cursor-pointer flex items-center justify-center p-0.5 rounded-full hover:bg-slate-200/50"
                                title="Đóng thông báo"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="space-y-1">
                            <h4 className="text-[11px] font-bold text-slate-800 leading-snug truncate block w-full">
                                {quizzes.find(
                                    (q) => q.id === ongoingAttempt.quiz_id,
                                )?.title || "Bài làm dang dở"}
                            </h4>
                            <p className="text-[9px] text-slate-400 font-medium">
                                Hệ thống đang bảo lưu bài làm.
                            </p>
                        </div>

                        {/* Action Button */}
                        <button
                            type="button"
                            onClick={() => {
                                navigateTo(`/quiz/${ongoingAttempt.quiz_id}`);
                            }}
                            className="w-full py-2 bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-700 hover:to-blue-800 text-white rounded-md text-[10px] font-extrabold text-center flex items-center justify-center gap-1 transition-all duration-150 cursor-pointer shadow-sm shadow-blue-500/10 active:scale-98"
                        >
                            <span>Tiếp tục làm bài</span>
                            <ArrowRight className="w-3 h-3 animate-pulse" />
                        </button>
                    </div>
                )}

            {/* Global Contact Modal */}
            <AnimatePresence>
                {globalContactModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setGlobalContactModalOpen(false)}
                            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs cursor-pointer"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 12 }}
                            transition={{
                                type: "spring",
                                damping: 26,
                                stiffness: 320,
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-xs bg-bg-base rounded-3xl border border-slate-200 shadow-2xl cursor-default z-10"
                        >
                            {/* Translucent Washi Tape Strip at Top Center */}
                            <div
                                className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 rounded-[2px] -rotate-1 pointer-events-none z-30"
                                style={{
                                    backgroundColor: "var(--note-tape-sage)",
                                }}
                            />

                            {/* Close button X */}
                            <button
                                type="button"
                                onClick={() => setGlobalContactModalOpen(false)}
                                className="absolute top-3.5 right-3.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:border-brand-300 p-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center z-20"
                                title="Đóng"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>

                            <div className="relative overflow-hidden rounded-3xl p-6 text-center space-y-4">
                                {/* Subtle Fading Dot-Grid Texture */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 opacity-65 dark:opacity-45"
                                    style={{
                                        backgroundImage:
                                            "radial-gradient(var(--border-secondary) 1.1px, transparent 1.1px)",
                                        backgroundSize: "18px 18px",
                                        WebkitMaskImage:
                                            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 80%)",
                                        maskImage:
                                            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 80%)",
                                    }}
                                />

                                <div className="relative z-10 space-y-4">
                                    {/* Circular Teacher Avatar with Hand-Drawn Ring */}
                                    <div className="relative inline-flex items-center justify-center mt-1">
                                        <svg
                                            viewBox="0 0 96 96"
                                            className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <ellipse
                                                cx="48"
                                                cy="48"
                                                rx="44"
                                                ry="43"
                                                stroke="var(--note-ring)"
                                                strokeWidth="1.4"
                                                transform="rotate(-8 48 48)"
                                            />
                                        </svg>
                                        <div className="w-20 h-20 rounded-full p-1.5 bg-brand-100/80 dark:bg-brand-100/40">
                                            <img
                                                src="/images/trang.jpg"
                                                alt="Cô Trang"
                                                className="w-full h-full rounded-full object-cover border border-white dark:border-slate-700"
                                            />
                                        </div>
                                    </div>

                                    {/* Serif Title with Coral Underline + Handwritten Subtitle */}
                                    <div className="space-y-1">
                                        <div className="inline-block">
                                            <h3 className="font-serif font-bold text-2xl text-brand-600 dark:text-brand-300 tracking-tight leading-tight">
                                                Liên hệ cô Trang.
                                            </h3>
                                            <svg
                                                viewBox="0 0 160 10"
                                                className="w-36 h-2.5 mx-auto mt-0.5"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M3 5 C48 2, 114 3, 157 5"
                                                    stroke="var(--note-coral)"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                        </div>
                                        <p className="font-note text-base text-slate-500 dark:text-slate-400">
                                            Chọn phương thức liên hệ thuận tiện
                                            nhất ✎
                                        </p>
                                    </div>

                                    {/* Contact Channels List */}
                                    <div className="flex flex-col gap-2 pt-1 text-left">
                                        <a
                                            href="https://zalo.me/0914765601"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group w-full px-3.5 py-2.5 bg-white hover:border-brand-300 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                                        >
                                            <span>Zalo (Cô Trang)</span>
                                            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300 group-hover:translate-x-0.5 transition-transform">
                                                Mở Zalo →
                                            </span>
                                        </a>
                                        <a
                                            href="https://m.me/nguyen.trang.724265"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group w-full px-3.5 py-2.5 bg-white hover:border-brand-300 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                                        >
                                            <span>Messenger</span>
                                            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300 group-hover:translate-x-0.5 transition-transform">
                                                Mở chat →
                                            </span>
                                        </a>
                                        <a
                                            href="https://www.facebook.com/nguyen.trang.724265"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group w-full px-3.5 py-2.5 bg-white hover:border-brand-300 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                                        >
                                            <span>Facebook Cô Trang</span>
                                            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300 group-hover:translate-x-0.5 transition-transform">
                                                Ghé thăm →
                                            </span>
                                        </a>
                                        <a
                                            href="tel:0914765601"
                                            className="group w-full px-3.5 py-2.5 bg-white hover:border-brand-300 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                                        >
                                            <span>Phone / SĐT</span>
                                            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300 group-hover:translate-x-0.5 transition-transform">
                                                Gọi ngay →
                                            </span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Global Bug Report Modal */}
            <AnimatePresence>
                {globalBugModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => {
                                if (sendingBug) return;
                                setBugImage(null);
                                setGlobalBugModalOpen(false);
                                setBugSubmitted(false);
                            }}
                            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs cursor-pointer"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 12 }}
                            transition={{
                                type: "spring",
                                damping: 26,
                                stiffness: 320,
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-sm bg-bg-base rounded-3xl border border-slate-200 shadow-2xl cursor-default z-10"
                        >
                            {/* Translucent Washi Tape Strip at Top Center */}
                            <div
                                className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 rounded-[2px] rotate-1 pointer-events-none z-30"
                                style={{
                                    backgroundColor:
                                        "var(--note-tape-lavender)",
                                }}
                            />

                            {/* Close button X */}
                            <button
                                type="button"
                                onClick={() => {
                                    if (sendingBug) return;
                                    setBugImage(null);
                                    setGlobalBugModalOpen(false);
                                    setBugSubmitted(false);
                                }}
                                className="absolute top-3.5 right-3.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:border-brand-300 p-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center z-20"
                                title="Đóng"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>

                            <div className="relative max-h-[88dvh] overflow-y-auto rounded-3xl p-6">
                                {/* Subtle Fading Dot-Grid Texture */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 opacity-65 dark:opacity-45"
                                    style={{
                                        backgroundImage:
                                            "radial-gradient(var(--border-secondary) 1.1px, transparent 1.1px)",
                                        backgroundSize: "18px 18px",
                                        WebkitMaskImage:
                                            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 80%)",
                                        maskImage:
                                            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 80%)",
                                    }}
                                />

                                <div className="relative z-10">
                                    {bugSubmitted ? (
                                        <div className="text-center space-y-4 py-4">
                                            <div className="w-12 h-12 bg-brand-100 text-brand-600 dark:text-brand-300 rounded-2xl flex items-center justify-center mx-auto">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <div className="inline-block">
                                                    <h3 className="font-serif font-bold text-2xl text-brand-600 dark:text-brand-300 tracking-tight">
                                                        Gửi thành công.
                                                    </h3>
                                                    <svg
                                                        viewBox="0 0 140 10"
                                                        className="w-32 h-2.5 mx-auto mt-0.5"
                                                        fill="none"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            d="M3 5 C42 2, 100 3, 137 5"
                                                            stroke="var(--note-coral)"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                </div>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed px-2 font-medium">
                                                    Cảm ơn đóng góp của bạn!
                                                    Thông tin lỗi đã được ghi
                                                    nhận để kiểm tra và sửa đổi
                                                    sớm nhất.
                                                </p>
                                            </div>
                                            <div className="pt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setGlobalBugModalOpen(
                                                            false,
                                                        );
                                                        setBugSubmitted(false);
                                                        setBugTitle("");
                                                        setBugContent("");
                                                    }}
                                                    className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                                                >
                                                    Đóng lại
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={async (e) => {
                                                e.preventDefault();
                                                if (
                                                    sendingBug || !bugTitle.trim() ||
                                                    !bugContent.trim()
                                                ) {
                                                    return;
                                                }
                                                try {
                                                    setSendingBug(true);
                                                    const fullDesc = `Tiêu đề: ${bugTitle.trim()}\n\nChi tiết: ${bugContent.trim()}`;
                                                    await submitBugReport(
                                                        bugSenderName.trim() ||
                                                            "Ẩn danh",
                                                        fullDesc,
                                                        bugImage,
                                                    );
                                                    setBugImage(null);
                                                    setBugTitle("");
                                                    setBugContent("");
                                                    setBugSubmitted(true);
                                                } catch (err: any) {
                                                    alert(
                                                        "Lỗi khi gửi báo cáo: " +
                                                            (err.message ||
                                                                err),
                                                    );
                                                } finally {
                                                    setSendingBug(false);
                                                }
                                            }}
                                            className="space-y-4"
                                        >
                                            {/* Serif Header with Coral Underline */}
                                            <div className="space-y-1 text-left">
                                                <div className="inline-block">
                                                    <h3 className="font-serif font-bold text-2xl text-brand-600 dark:text-brand-300 tracking-tight leading-tight">
                                                        Báo cáo lỗi hệ thống.
                                                    </h3>
                                                    <svg
                                                        viewBox="0 0 180 10"
                                                        className="w-40 h-2.5 mt-0.5"
                                                        fill="none"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            d="M2 5 C54 2, 126 3, 178 5"
                                                            stroke="var(--note-coral)"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                </div>
                                                <p className="font-note text-base text-slate-500 dark:text-slate-400">
                                                    Ghi lại lỗi bạn gặp để cô
                                                    Trang hỗ trợ sớm nhé ✎
                                                </p>
                                            </div>

                                            <div className="space-y-3 text-left">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                        Tiêu đề lỗi
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={bugTitle}
                                                        onChange={(e) =>
                                                            setBugTitle(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Ví dụ: Lỗi hiển thị công thức Toán ở câu số 5"
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                                                        required
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                        Tên người gửi
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={bugSenderName}
                                                        onChange={(e) =>
                                                            setBugSenderName(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Nhập họ và tên của bạn nếu muốn"
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
                                                        required
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                        Chi tiết lỗi gặp phải
                                                    </label>
                                                    <textarea
                                                        rows={3}
                                                        value={bugContent}
                                                        onChange={(e) =>
                                                            setBugContent(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Mô tả chi tiết lỗi để cô Trang hỗ trợ bạn tốt nhất..."
                                                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all resize-none"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <BugImageInput image={bugImage} onChange={setBugImage} />

                                            {/* Lời cảm ơn */}
                                            <p className="font-note text-sm text-slate-500 dark:text-slate-400 text-left flex items-center gap-1.5">
                                                <img
                                                    src="/icons/sakura.png"
                                                    alt=""
                                                    className="w-3.5 h-3.5 object-contain inline-block"
                                                />
                                                <span>
                                                    Lời cảm ơn: Cảm ơn bạn rất
                                                    nhiều!
                                                </span>
                                            </p>

                                            <div className="pt-1">
                                                <button
                                                    type="submit"
                                                    disabled={sendingBug}
                                                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                                                >
                                                    {sendingBug ? "Đang gửi…" : "Gửi báo cáo"}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
}
