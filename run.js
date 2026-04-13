const { chromium } = require("playwright");
const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs-extra");
const path = require("path");
const config = require("./config");

// =============================================
// 메인 실행
// =============================================
async function main() {
  console.log(`\n🚀 ${config.site.name} 문서화 시작...\n`);

  // 출력 폴더 초기화
  await fs.ensureDir(config.output.screenshotDir);
  await fs.ensureDir(config.output.reportPath);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  // 1. 로그인
  console.log("🔐 로그인 중...");
  await login(page);
  console.log("✅ 로그인 완료\n");

  // 2. 페이지별 스크린샷 + 설명 생성
  const results = [];
  for (const pageConfig of config.pages) {
    const result = await documentPage(page, pageConfig);
    if (result) results.push(result);
  }

  await browser.close();

  // 3. 보고서 생성
  console.log("\n📄 보고서 생성 중...");
  await generateHTMLReport(results);
  await generateMarkdownReport(results);

  console.log(`\n✅ 완료! 결과물:`);
  console.log(`   📁 스크린샷: ${config.output.screenshotDir}/`);
  console.log(`   📄 HTML 보고서: ${config.output.reportPath}/index.html`);
  console.log(`   📝 Markdown: ${config.output.reportPath}/report.md\n`);
}

// =============================================
// 로그인
// =============================================
async function login(page) {
  const { loginUrl, emailField, passwordField, submitButton, email, password } = config.auth;

  await page.goto(config.site.baseUrl + loginUrl);
  await page.waitForLoadState("networkidle");

  await page.fill(emailField, email);
  await page.fill(passwordField, password);
  await page.click(submitButton);
  await page.waitForLoadState("networkidle");
}

// =============================================
// 페이지 문서화
// =============================================
async function documentPage(page, pageConfig) {
  const { url, name } = pageConfig;
  const fullUrl = config.site.baseUrl + url;
  const filename = url.replace(/\//g, "_").replace(/^_/, "") || "home";
  const screenshotPath = path.join(config.output.screenshotDir, `${filename}.png`);

  console.log(`📸 ${name} (${url})`);

  try {
    await page.goto(fullUrl, { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(1000);

    // 스크린샷
    await page.screenshot({ path: screenshotPath, fullPage: true });

    // Claude API로 설명 생성
    const description = await generateDescription(screenshotPath, name, url);

    console.log(`   ✅ 완료`);
    return { name, url, screenshotPath, description, filename };

  } catch (err) {
    console.log(`   ⚠️  스킵 (${err.message.slice(0, 50)})`);
    return null;
  }
}

// =============================================
// Claude API로 페이지 설명 생성
// =============================================
async function generateDescription(screenshotPath, pageName, pageUrl) {
  if (!config.anthropic.apiKey) {
    return `${pageName} 페이지입니다. (ANTHROPIC_API_KEY 없음 — 설명 자동 생성 불가)`;
  }

  try {
    const client = new Anthropic({ apiKey: config.anthropic.apiKey });
    const imageData = await fs.readFile(screenshotPath);
    const base64Image = imageData.toString("base64");

    const response = await client.messages.create({
      model: config.anthropic.model,
      max_tokens: 500,
      messages: [{
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: "image/png", data: base64Image },
          },
          {
            type: "text",
            text: `이 스크린샷은 "${config.site.name}" 웹사이트의 "${pageName}" 페이지입니다 (URL: ${pageUrl}).
            
다음 형식으로 한국어로 설명해주세요:
1. 이 페이지의 목적 (1-2문장)
2. 주요 기능 목록 (3-5개, 불릿 포인트)
3. 사용자가 이 페이지에서 할 수 있는 것 (1-2문장)

간결하고 명확하게 작성해주세요.`,
          },
        ],
      }],
    });

    return response.content[0].text;
  } catch (err) {
    return `${pageName} 페이지입니다.`;
  }
}

// =============================================
// HTML 보고서 생성
// =============================================
async function generateHTMLReport(results) {
  const validResults = results.filter(Boolean);
  const now = new Date().toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  const pagesHTML = validResults.map((r, i) => `
    <section class="page-section" id="page-${i}">
      <div class="page-header">
        <h2>${i + 1}. ${r.name}</h2>
        <code>${r.url}</code>
      </div>
      <div class="page-content">
        <div class="screenshot-wrap">
          <img src="../${r.screenshotPath}" alt="${r.name}" loading="lazy">
        </div>
        <div class="description">
          <h3>📋 페이지 설명</h3>
          <div class="desc-text">${r.description.replace(/\n/g, "<br>")}</div>
        </div>
      </div>
    </section>
  `).join("\n");

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.site.name} — 사용자 설명서</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f5f5f7; color: #1d1d1f; }
    
    header { background: #1d1d1f; color: #fff; padding: 40px; text-align: center; }
    header h1 { font-size: 32px; margin-bottom: 8px; }
    header p { color: #aaa; font-size: 14px; }
    
    nav { background: #fff; border-bottom: 1px solid #e5e5e5; padding: 16px 40px; position: sticky; top: 0; z-index: 100; }
    nav ul { display: flex; gap: 16px; list-style: none; flex-wrap: wrap; }
    nav a { color: #0066cc; text-decoration: none; font-size: 13px; }
    nav a:hover { text-decoration: underline; }
    
    main { max-width: 1200px; margin: 0 auto; padding: 40px 20px; }
    
    .page-section { background: #fff; border-radius: 16px; margin-bottom: 40px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
    .page-header { padding: 24px 32px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 16px; }
    .page-header h2 { font-size: 20px; }
    .page-header code { background: #f5f5f7; padding: 4px 10px; border-radius: 6px; font-size: 13px; color: #666; }
    
    .page-content { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
    .screenshot-wrap { border-right: 1px solid #f0f0f0; padding: 24px; background: #fafafa; }
    .screenshot-wrap img { width: 100%; border-radius: 8px; border: 1px solid #e5e5e5; }
    
    .description { padding: 32px; }
    .description h3 { font-size: 16px; margin-bottom: 16px; color: #333; }
    .desc-text { font-size: 14px; line-height: 1.8; color: #555; }
    
    footer { text-align: center; padding: 40px; color: #aaa; font-size: 13px; }
    
    @media (max-width: 768px) {
      .page-content { grid-template-columns: 1fr; }
      .screenshot-wrap { border-right: none; border-bottom: 1px solid #f0f0f0; }
    }
  </style>
</head>
<body>
  <header>
    <h1>${config.site.name} 사용자 설명서</h1>
    <p>생성일: ${now} · 총 ${validResults.length}개 페이지</p>
  </header>
  
  <nav>
    <ul>
      ${validResults.map((r, i) => `<li><a href="#page-${i}">${i + 1}. ${r.name}</a></li>`).join("\n      ")}
    </ul>
  </nav>
  
  <main>
    ${pagesHTML}
  </main>
  
  <footer>
    <p>자동 생성 by web-documenter · github.com/chaop2026/web-documenter</p>
  </footer>
</body>
</html>`;

  await fs.writeFile(path.join(config.output.reportPath, "index.html"), html);
}

// =============================================
// Markdown 보고서 생성
// =============================================
async function generateMarkdownReport(results) {
  const validResults = results.filter(Boolean);
  const now = new Date().toLocaleDateString("ko-KR");

  let md = `# ${config.site.name} 사용자 설명서\n\n`;
  md += `생성일: ${now}\n\n`;
  md += `## 목차\n\n`;
  validResults.forEach((r, i) => {
    md += `${i + 1}. [${r.name}](#${i + 1}-${r.name.replace(/\s/g, "-")})\n`;
  });
  md += `\n---\n\n`;

  validResults.forEach((r, i) => {
    md += `## ${i + 1}. ${r.name}\n\n`;
    md += `**URL:** \`${r.url}\`\n\n`;
    md += `![${r.name}](../${r.screenshotPath})\n\n`;
    md += `### 설명\n\n${r.description}\n\n`;
    md += `---\n\n`;
  });

  await fs.writeFile(path.join(config.output.reportPath, "report.md"), md);
}

main().catch(console.error);
