export type ContentCollection =
  | "projects"
  | "skills"
  | "experience"
  | "education"
  | "apps"
  | "socials"
  | "resume"
  | "profile";

export type ContentRow<T extends Record<string, unknown> = Record<string, unknown>> = {
  id?: string;
  collection: ContentCollection;
  slug: string;
  title: string;
  description: string;
  data: T;
  published: boolean;
  sort_order: number;
};

export type PublicContent<T extends Record<string, unknown> = Record<string, unknown>> =
  Omit<ContentRow<T>, "data"> & T;

export type ProjectData = { category: string; technologies: string[]; repository: string; featured: boolean; live_preview?: string; screenshots?: string[] };
export type SkillData = { items: string[] };
export type EducationData = { period: string; result: string; place: string };
export type ExperienceData = { organization: string; period: string; arrangement: string };
export type AppData = {
  version: string; package_id: string; file_name: string; file_path: string; icon_path: string;
  file_bytes: number; sha256: string; category: string; source: string;
  build_type?: string; version_code?: number; min_sdk?: number; target_sdk?: number;
  permissions?: string[]; original_file_name?: string; signing?: string;
};
export type ResumeData = { file_path: string; file_name: string };
export type SocialData = { url: string; verified: boolean };
export type ProfileData = { email: string; phone: string; location: string };

export const projectContent: ContentRow<ProjectData>[] = [
  {
    collection: "projects", slug: "belc-sambrial", title: "BELC Sambrial",
    description: "An education and skills academy website with a Gemini-powered chatbot.",
    data: { category: "Academy website", technologies: ["React", "Vite", "Tailwind", "Express", "SQLite", "Gemini"], repository: "https://github.com/muhammadhassan01299-tech/BELC-Sambrial", featured: true },
    published: true, sort_order: 1,
  },
  {
    collection: "projects", slug: "laxen-sports-wear", title: "LAXEN Sports Wear",
    description: "A sportswear e-commerce catalog with an interactive customizer, an AI assistant, and a POS administrative dashboard.",
    data: { category: "Commerce platform", technologies: ["React", "Vite", "TypeScript", "Express", "PostgreSQL", "Gemini API"], repository: "https://github.com/muhammadhassan01299-tech/laxen-sports-wear-Legandery", featured: true },
    published: true, sort_order: 2,
  },
  {
    collection: "projects", slug: "bagzinic-website", title: "Bagzinic Website",
    description: "A website project with frontend and server structure plus deployment configuration.",
    data: { category: "Web application", technologies: [], repository: "https://github.com/muhammadhassan01299-tech/bagzinic-website", featured: false },
    published: true, sort_order: 3,
  },
  {
    collection: "projects", slug: "personal-portfolio", title: "Personal Portfolio",
    description: "A portfolio website project built with the React and TypeScript ecosystem.",
    data: { category: "Portfolio website", technologies: ["React", "TypeScript"], repository: "https://github.com/muhammadhassan01299-tech/PortFolio_Muhammad", featured: false },
    published: true, sort_order: 4,
  },
  {
    collection: "projects", slug: "my-love-sanctuary", title: "My Love Sanctuary",
    description: "A personalized, interactive web experience.",
    data: { category: "Interactive web experience", technologies: [], repository: "https://github.com/muhammadhassan01299-tech/my-love-sanctuary", featured: true, live_preview: "https://my-love-sanctuary.vercel.app" },
    published: true, sort_order: 5,
  },
];

export const skillContent: ContentRow<SkillData>[] = [
  { collection: "skills", slug: "programming", title: "Programming", description: "Languages and web fundamentals.", data: { items: ["Python", "JavaScript", "HTML", "CSS", "TypeScript fundamentals"] }, published: true, sort_order: 1 },
  { collection: "skills", slug: "backend-data", title: "Backend & data", description: "API and database work.", data: { items: ["FastAPI", "REST APIs", "Swagger/OpenAPI", "Basic Django", "PostgreSQL", "SQL fundamentals"] }, published: true, sort_order: 2 },
  { collection: "skills", slug: "frontend", title: "Frontend", description: "Interface implementation and web layout.", data: { items: ["React fundamentals", "Responsive web development", "UI implementation", "Frontend/backend integration"] }, published: true, sort_order: 3 },
  { collection: "skills", slug: "tools-ai", title: "Tools & AI", description: "Development workflow and AI-assisted work.", data: { items: ["Git", "GitHub", "Postman", "Docker", "VS Code", "Prompt engineering", "AI-assisted coding and debugging"] }, published: true, sort_order: 4 },
  { collection: "skills", slug: "creative", title: "AI & creative", description: "Digital media and design interests listed in the CV.", data: { items: ["AI tools", "AI video and image generation", "Graphic design", "Website design"] }, published: true, sort_order: 5 },
];

export const educationContent: ContentRow<EducationData>[] = [
  { collection: "education", slug: "bs-computer-science", title: "BS Computer Science", description: "Government College University Faisalabad (GCUF)", data: { period: "2021–2025", result: "CGPA: 3.22 / 4.00", place: "Faisalabad, Pakistan" }, published: true, sort_order: 1 },
  { collection: "education", slug: "intermediate-ics", title: "Intermediate, ICS (Physics)", description: "Aspire College", data: { period: "", result: "", place: "" }, published: true, sort_order: 2 },
  { collection: "education", slug: "matriculation", title: "Matriculation, Science / Biology", description: "Islamia School, Sambrial", data: { period: "", result: "", place: "Sambrial, Pakistan" }, published: true, sort_order: 3 },
];

export const experienceContent: ContentRow<ExperienceData>[] = [
  { collection: "experience", slug: "independent-development", title: "Independent Software Developer / AI-Assisted Project Builder", description: "Self-directed project work building websites, APIs, software prototypes, and AI-assisted applications. CV lists GitHub, Postman, PostgreSQL, Docker, and online hosting among the tools used.", data: { organization: "Self-directed", period: "", arrangement: "Independent work" }, published: true, sort_order: 1 },
  { collection: "experience", slug: "technology-instructor", title: "Technology Instructor", description: "Teaches beginner-friendly computing and technology through practical demonstrations, including AI tools, prompt engineering, coding concepts, and guided projects.", data: { organization: "Academy teaching", period: "", arrangement: "Teaching" }, published: true, sort_order: 2 },
  { collection: "experience", slug: "government-short-term", title: "Short-term government department work", description: "The CV lists approximately 3–4 months in a government workplace. Designation, department, dates, and duties were not provided.", data: { organization: "Government department", period: "Approximately 3–4 months (CV)", arrangement: "Short-term" }, published: true, sort_order: 3 },
];

export const appContent: ContentRow<AppData>[] = [
  {
    collection: "apps", slug: "calcverse", title: "CalcVerse",
    description: "A multi-tool calculator app with scientific, graphing, conversion, and ledger tools.",
    data: { version: "1.0", version_code: 1, package_id: "com.aistudio.calcverse.mxwqz", file_name: "Calculas Calculator by Wali Hassan.apk", original_file_name: "Calculas Calculator by Wali Hassan.apk", file_path: "/apks/calcverse.apk", icon_path: "/images/apps/calcverse.png", file_bytes: 20615214, sha256: "A1563B0CBBFA5716E3EDBBD9B95823E2FBE2B1B597E8CD639A47FCFC53A940E0", category: "Productivity", build_type: "Debug", min_sdk: 24, target_sdk: 36, permissions: ["android.permission.RECORD_AUDIO"], signing: "An APK signing block is present. The certificate was not inspected.", source: "Original APK supplied by the owner. Package, version, SDK levels, debug flag and permissions were read from its AndroidManifest.xml; its SHA-256 matches the owner's original file." },
    published: true, sort_order: 1,
  },
  {
    collection: "apps", slug: "belc-fitness", title: "BELC Fitness",
    description: "A local-first fitness, nutrition, hydration, habit, and wellness app. Its project documentation says app data stays on the device.",
    data: { version: "1.0", version_code: 1, package_id: "com.aistudio.belcfitness.kxzmqp", file_name: "BELC-Fitness_app-debug.apk", original_file_name: "app-debug.apk", file_path: "/apks/belc-fitness.apk", icon_path: "/images/apps/belc-fitness.png", file_bytes: 19905808, sha256: "E17BECC25FA60FB6D00B71250AA1C17C36EDFFF272F9F34D6534A7D9F52DAE30", category: "Health & fitness", build_type: "Debug", min_sdk: 24, target_sdk: 36, permissions: ["android.permission.POST_NOTIFICATIONS"], signing: "An APK signing block is present. The certificate was not inspected.", source: "Original APK supplied by the owner (file name app-debug.apk). Package, version, SDK levels, debug flag and permissions were read from its AndroidManifest.xml; its SHA-256 matches the owner's original file." },
    published: true, sort_order: 2,
  },
  {
    collection: "apps", slug: "wali-stopwatch", title: "Wali StopWatch",
    description: "a stop watch used for daily life time counting problems and in psorts",
    data: { version: "1.0", version_code: 1, package_id: "com.aistudio.walistopwatch.kxwmzn", file_name: "walistop_watch.apk", original_file_name: "walistop_watch.apk", file_path: "/apks/walistop_watch.apk", icon_path: "/images/apps/walistop_watch.png", file_bytes: 19087600, sha256: "4183C374AC7530BB3CA7EEC27427557D7A91FF5AC480E48142C2B92A110BFD60", category: "Utilities", build_type: "Debug", min_sdk: 24, target_sdk: 36, permissions: ["android.permission.POST_NOTIFICATIONS", "android.permission.VIBRATE", "android.permission.FOREGROUND_SERVICE", "android.permission.FOREGROUND_SERVICE_SPECIAL_USE"], signing: "An APK signing block is present. The certificate was not inspected.", source: "Original APK supplied by the owner (file name walistop_watch.apk). Package, version, SDK levels, debug flag and permissions were read from its AndroidManifest.xml; its SHA-256 matches the owner's original file." },
    published: true, sort_order: 3,
  },
  {
    collection: "apps", slug: "student-app", title: "Student-App",
    description: "Manage students, classes, exams, fees, attendance and performance analytics with smart offline and cloud support.",
    data: { version: "1.0", version_code: 1, package_id: "com.aistudio.classcalculator.xkqpzm", file_name: "student-app.apk", original_file_name: "student-app.apk", file_path: "/apks/student-app.apk", icon_path: "/images/apps/student-app.png", file_bytes: 31396100, sha256: "64678CC79C0D4F9024FE68DC53B9B9CD10B8F29942A1209386AB59AB5A938356", category: "Education", build_type: "Debug", min_sdk: 24, target_sdk: 36, permissions: ["android.permission.INTERNET", "android.permission.ACCESS_NETWORK_STATE", "android.permission.POST_NOTIFICATIONS", "android.permission.USE_BIOMETRIC", "android.permission.USE_FINGERPRINT", "com.google.android.providers.gsf.permission.READ_GSERVICES", "android.permission.WAKE_LOCK", "android.permission.RECEIVE_BOOT_COMPLETED", "android.permission.FOREGROUND_SERVICE"], signing: "An APK signing block is present. The certificate was not inspected.", source: "Original APK supplied by the owner (file name student-app.apk). Package, version, SDK levels, debug flag and permissions were read from its AndroidManifest.xml; its SHA-256 matches the owner's original file." },
    published: true, sort_order: 4,
  },
];

export const resumeContent: ContentRow<ResumeData>[] = [
  { collection: "resume", slug: "original-cv", title: "Original professional CV", description: "The supplied original PDF. It has not been rewritten.", data: { file_path: "/cv/wali-hassan-cv.pdf", file_name: "Wali_Hassan_Advanced_Professional_CV.pdf" }, published: true, sort_order: 1 },
];

export const socialContent: ContentRow<SocialData>[] = [
  { collection: "socials", slug: "github", title: "GitHub", description: "Public code and project repositories.", data: { url: "https://github.com/muhammadhassan01299-tech", verified: true }, published: true, sort_order: 1 },
  { collection: "socials", slug: "linkedin", title: "LinkedIn", description: "Professional profile.", data: { url: "https://www.linkedin.com/in/muhammad-wali-hassan-a845ba3a5/", verified: true }, published: true, sort_order: 2 },
  { collection: "socials", slug: "instagram", title: "Instagram", description: "Code With Muhammad.", data: { url: "https://www.instagram.com/code_with_muhammad99/", verified: true }, published: true, sort_order: 3 },
  { collection: "socials", slug: "tiktok", title: "TikTok", description: "Code With Muhammad.", data: { url: "https://www.tiktok.com/@code_with_muhammad09", verified: true }, published: true, sort_order: 4 },
];

export const profileContent: ContentRow<ProfileData>[] = [
  { collection: "profile", slug: "contact", title: "Contact details", description: "Verified contact details supplied in the CV.", data: { email: "muhammadhassan01299@gmail.com", phone: "+92 313 1498344", location: "Sambrial, Sialkot, Punjab, Pakistan" }, published: true, sort_order: 1 },
];
