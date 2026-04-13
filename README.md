# 🔍 web-documenter

웹사이트를 자동으로 돌아다니며 스크린샷 + AI 설명이 담긴 사용자 설명서를 생성합니다.

---

## 사용 방법 (개발자용)

### 1단계 — 설치

```bash
git clone https://github.com/chaop2026/web-documenter
cd web-documenter
npm install
npx playwright install chromium
```

### 2단계 — 설정

`config.js` 파일 열어서 수정:

```js
site: {
  name: "내 사이트 이름",
  baseUrl: "https://mysite.com",
},
auth: {
  email: "admin@mysite.com",
  password: "mypassword",
},
pages: [
  { url: "/dashboard", name: "대시보드" },
  { url: "/profile",   name: "프로필" },
  // 원하는 페이지 추가
],
```

### 3단계 — 실행

```bash
# AI 설명 생성 포함
ANTHROPIC_API_KEY=your_key node run.js

# 스크린샷만 (API 키 없이)
node run.js
```

### 4단계 — 결과 확인

```
report/index.html   ← 브라우저로 열기
report/report.md    ← Markdown 버전
screenshots/        ← 페이지별 스크린샷
```

---

## 결과물 예시

- 📸 페이지별 전체 스크린샷
- 📋 AI가 작성한 한국어/영어 설명
- 📄 HTML 사용자 설명서 (목차 포함)
- 📝 Markdown 버전

---

## 지원 환경

- Node.js 18 이상
- macOS / Windows / Linux

---

## 웹 버전

설치 없이 브라우저에서 바로 사용: [web-documenter.vercel.app](https://web-documenter.vercel.app)
