// =============================================
// web-documenter 설정 파일
// 이 파일만 수정하면 어떤 사이트에도 적용 가능
// =============================================

module.exports = {
  // 사이트 정보
  site: {
    name: "SchoolJob",
    baseUrl: "http://localhost:3002",  // 또는 "https://schooljob.site"
  },

  // 로그인 정보
  auth: {
    loginUrl: "/users/sign_in",
    emailField: "#user_email",        // 이메일 input selector
    passwordField: "#user_password",  // 비밀번호 input selector
    submitButton: "input[type=submit]",
    email: "admin@schooljob.site",
    password: "Admin1234!",
  },

  // 스크린샷 찍을 페이지 목록
  pages: [
    { url: "/",                         name: "메인 홈" },
    { url: "/instructor/dashboard",     name: "강사 대시보드" },
    { url: "/instructor/profile",       name: "강사 프로필" },
    { url: "/instructor/zones",         name: "구역 선택" },
    { url: "/instructor/documents",     name: "서류 관리" },
    { url: "/jobs",                     name: "공고 목록" },
    { url: "/blog",                     name: "블로그" },
    { url: "/admin",                    name: "어드민 대시보드" },
    { url: "/admin/blog_posts",         name: "어드민 블로그 관리" },
    { url: "/admin/blog_posts/new",     name: "어드민 블로그 작성" },
  ],

  // 출력 설정
  output: {
    screenshotDir: "./screenshots",
    reportPath: "./report",
    language: "ko",  // 설명 언어: "ko" 또는 "en"
  },

  // Anthropic API (페이지 설명 자동 생성용)
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: "claude-sonnet-4-20250514",
  },
};
