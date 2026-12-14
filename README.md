# codeIO

개념 읽기 → 문제 풀기 → 제출 → 채점 → 다음 문제를 한 화면에서 잇는 커리큘럼형 알고리즘 학습 사이트(MVP).
JavaScript는 브라우저 Web Worker에서, Java는 Cloudflare Sandbox 컨테이너에서 채점합니다.

## 무엇이 들어 있나

| 영역 | 내용 |
| --- | --- |
| 커리큘럼 | 1개 트랙, 8개 챕터(배열·문자열·해시·스택/큐·정렬·이분탐색·BFS/DFS·DP), 챕터별 MDX 레슨 |
| 문제 | 16문제(챕터당 2문제), 문제마다 숨김 테스트 10~14개를 정답 코드로 자동 생성 |
| 에디터 | CodeMirror 6, JS/Java 문법 강조, 문제·언어별 자동 저장(localStorage), ⌘/Ctrl+Enter 실행 |
| 채점 | AC/WA/TLE/RE/CE, 예제 실행(출력 비교 표시)과 제출(숨김 테스트) |
| 힌트 | 단계별 텍스트 힌트 + 레슨 속 단계별 시각화(`<StepViz>`) |
| 진도 | 게스트는 localStorage, 로그인하면 Supabase에 제출 기록·진도 저장 |
| 인증 | Supabase Auth(GitHub·Google) |

## 빠른 시작 (로컬)

```bash
npm install
npm run dev        # http://localhost:3000
```

환경 변수가 없어도 **게스트 모드**로 바로 돌아갑니다. Java 실행은 로컬 JDK(`javac`, `java`, 17 이상)를 씁니다.

```bash
npm run typecheck      # TypeScript 7 (tsc)
npm run lint           # ESLint (typescript-eslint는 TS 6 API를 쓰므로 typescript 이름은 6.0 별칭)
npm run check:content  # 예제 출력 = 정답 코드 출력인지, 테스트 10개 이상인지 검사
```

## 구조

```
src/
  app/
    learn/[chapter]/        레슨(MDX) + 챕터 문제 목록, 빌드 시 정적 생성
    problems/[slug]/        풀이 화면(Workspace, Editor)
    api/problems/[slug]/tests  JS 제출 시 숨김 테스트 전달
    api/judge/java          Java 실행·채점(판정은 서버에서, 기대 출력은 서버 밖으로 안 나감)
    actions/submissions.ts  Server Function: JS 제출 저장, 내 진도 조회
    auth/callback           OAuth 콜백
  content/
    chapters.ts             트랙·챕터 순서
    lessons/*.mdx           레슨 본문
    problems/*.ts           문제 정의(지문, 시작 코드, 정답 함수, 숨김 입력 생성기)
  lib/judge/                채점 로직(Web Worker 러너, Java 실행기)
  lib/supabase/             Supabase 클라이언트
workers/judge/              Java 채점 Worker(Cloudflare Sandbox SDK + JDK 25 컨테이너)
supabase/migrations/        DB 스키마 + RLS
```

### 문제 추가하기

`src/content/problems/<챕터>.ts`에 객체 하나를 추가합니다. 기대 출력은 손으로 쓰지 않습니다.

```ts
{
  slug: "my-problem", chapter: "arrays", title: "...", difficulty: 1, timeLimitMs: 1000,
  statement: "...", input: "...", output: "...",
  samples: [{ input: "3\n1 2 3", output: "6" }],
  hints: ["..."],
  starter: { javascript: jsStarter(`...`), java: javaStarter(`...`) },
  reference: (input) => /* 정답 풀이 */ "6",
  generate: (rng) => [/* 숨김 입력 문자열들 */],   // 시드 고정이라 항상 같은 테스트
}
```

그다음 `npm run check:content`로 예제와 테스트 개수를 확인합니다.

## Supabase 설정

1. [supabase.com](https://supabase.com)에서 프로젝트 생성
2. SQL Editor에 `supabase/migrations/20261214000000_init.sql` 실행 (또는 `supabase db push`)
3. Authentication → Providers에서 GitHub, Google 활성화
   - 콜백 URL: `https://<배포 도메인>/auth/callback`, 로컬은 `http://localhost:3000/auth/callback` (Authentication → URL Configuration의 Redirect URLs에 추가)
4. `.env.local` 작성 (`.env.example` 참고)

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

설정하면 Java 실행은 로그인 사용자만 쓸 수 있습니다(컨테이너 비용 보호).

참고 문서: [Server-Side Auth for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs), [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Cloudflare 배포

웹앱은 Workers 무료 플랜으로 배포됩니다(이때 Java 실행은 "준비 중"으로 표시). Java 채점 Worker는 Containers를 써서 Workers Paid 플랜(월 $5)과 Docker가 필요합니다. 채점 Worker를 배포한 뒤 `wrangler.jsonc`의 `JUDGE` 서비스 바인딩 주석을 풀고 `NEXT_PUBLIC_JAVA_JUDGE=on`으로 앱을 다시 빌드·배포하세요.

```bash
# 1) Java 채점 Worker
cd workers/judge
npm install
npx wrangler deploy                 # Dockerfile로 JDK 25 이미지 빌드 후 배포

# 2) Next.js 앱 (OpenNext)
cd ../..
npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL   # 또는 대시보드에서 변수 설정
npm run deploy                      # opennextjs-cloudflare build && deploy
```

- 앱 Worker는 `wrangler.jsonc`의 서비스 바인딩 `JUDGE`로 채점 Worker를 호출합니다. 공개 인터넷을 거치지 않습니다.
- `NEXT_PUBLIC_*` 값은 빌드 시점에 번들에 들어가므로 `npm run deploy` 전에 `.env.production` 등에 넣어 두세요.
- 로컬에서 실제 Sandbox로 테스트하려면 `cd workers/judge && npx wrangler dev`로 띄우고 `.env.local`에 `JUDGE_URL=http://localhost:8787`을 넣습니다.

참고 문서: [OpenNext for Cloudflare](https://opennext.js.org/cloudflare), [Next.js on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/), [Sandbox SDK](https://developers.cloudflare.com/sandbox/), [Containers 요금](https://developers.cloudflare.com/containers/platform/pricing/)

## 설계 메모 (MVP에서 의도적으로 받아들인 것)

- **Cache Components 비활성화**: Next.js 16 템플릿 기본값이지만 OpenNext에서는 아직 실험적이라 껐습니다. 레슨·문제 페이지는 `generateStaticParams`로 정적 생성하고, 로그인·진도는 클라이언트에서 채웁니다.
- **Proxy(middleware) 미사용**: OpenNext가 Node.js 런타임 middleware를 지원하지 않아, Supabase 세션 갱신은 브라우저 클라이언트가 맡고 서버는 `getClaims()`로 검증만 합니다.
- **JS 채점은 브라우저**: 숨김 테스트가 브라우저로 내려가고 판정도 조작할 수 있습니다. 랭킹·수료증을 붙이기 전에 JS도 Sandbox 채점으로 옮깁니다.
- **Java는 테스트마다 JVM 실행**: 정적 필드 상태가 섞이지 않아 정확하지만 테스트당 수십~수백 ms가 듭니다. 첫 실패에서 멈춰 시간을 아낍니다.
- **Sandbox는 사용자별 재사용**: `sandboxKey = u-<userId>`로 사용자마다 컨테이너 하나를 5분 유휴 타임아웃으로 재사용하고, 제출마다 작업 디렉터리만 새로 만들고 지웁니다. 사용자 코드는 권한 없는 `runner` 계정, 인터넷 차단 상태로 실행됩니다.
- **동시 실행 상한**: DO 관리 컨테이너에는 `max_instances`를 쓸 수 없어, 트래픽이 늘면 sandboxKey를 고정 풀(`pool-0`~`pool-N`)로 묶는 방식으로 상한을 둡니다.
