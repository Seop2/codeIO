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

## 해결해야 할 문제 (2026-12-14 배포본 점검)

배포본 https://codeio.lk9050.workers.dev 를 점검한 결과입니다. 범위는 홈, 학습, 내 진도, 8개 챕터, 16문제, JS 채점, 진도 저장, 404, 모바일 레이아웃입니다. 서버가 정상일 때는 16문제 모두 정답 코드로 통과했습니다. **채점 로직과 테스트 데이터는 정상이고**, 문제는 주로 Worker 안정성과 레이아웃입니다.

| # | 우선순위 | 문제 | 영향 |
| --- | --- | --- | --- |
| 1 | P0 | 숨김 테스트 API가 응답을 잘라 보내거나 503 반환 | 맞는 코드도 제출 실패 |
| 2 | P0 | Worker 리소스 한도 초과(Error 1102), 정상 화면도 HTTP 500 | 페이지 자체가 안 뜸 |
| 3 | P1 | 에디터에 긴 줄이 있으면 페이지 전체가 가로로 늘어남 | 지문이 화면 밖으로 밀림 |
| 4 | P2 | 홈 문구는 Java 채점 지원, 실제는 "준비 중" | 안내 불일치 |
| 5 | P2 | 초기화 버튼이 확인 없이 코드를 덮어씀 | 작성 코드 손실 위험 |
| 6 | P3 | 접근성 라벨, 404 탭 제목, 복사 버튼 피드백 | 완성도 |

1번과 2번은 원인이 같을 가능성이 높습니다. **숨김 테스트를 빌드 시점에 정적 파일로 만들면 둘 다 함께 해결될 가능성이 큽니다.**

### 1. [P0] 숨김 테스트 API 응답이 잘리거나 503

**증상**
- 문제를 연달아 제출하면 "테스트를 불러오지 못했어요"가 뜹니다.
- 응답이 잘리면 `Failed to execute 'json' on 'Response': Unexpected end of JSON input` 문구가 화면에 그대로 노출됩니다.
- 15문제를 연속 제출하자 6문제가 실패했습니다. 같은 코드를 몇 초 간격으로 다시 내자 6문제 모두 정답이었습니다.
- 연속 호출 시 상태 200인데 본문이 0B, 196KB, 256KB, 458KB, 512KB에서 끊긴 응답이 왔습니다. 503(Cloudflare 에러 HTML)도 섞여 나왔습니다.

**원인 (코드 기준)**
- `src/app/api/problems/[slug]/tests/route.ts` → `getHiddenTests()`가 **요청 시점에** 처리합니다. `generate(rng)`로 최대 10만 크기 입력을 만들고, `reference()`로 기대 출력을 계산한 뒤, 수 MB JSON을 직렬화합니다.
- 응답 크기는 next-taller 약 3.47MB, section-steps 약 3.46MB, merge-meetings 약 2.90MB, find-locker 약 2.65MB, delivery-truck 약 1.72MB입니다.
- 무료 플랜 Worker의 요청당 CPU 한도(10ms)를 넘기기 쉬운 작업입니다. 모듈 레벨 `cache` Map에 16문제 분량(수십 MB)이 쌓여 isolate 메모리(128MB)도 압박합니다.
- `cache-control: private, no-store`라 CDN이나 브라우저 캐시도 전혀 쓰지 않습니다.

**해결 방향**
1. **(추천)** `scripts/`에 빌드 스크립트를 추가해서 `getHiddenTests()` 결과를 `public/tests/<slug>.json`으로 미리 만들기
   - Workers Static Assets로 서빙되면 Worker CPU를 쓰지 않습니다.
   - 클라이언트는 `/tests/<slug>.json`을 받으면 됩니다. 파일명에 콘텐츠 해시를 붙이고 `immutable` 캐시를 겁니다.
2. 대안: 입력 생성과 기대 출력 계산을 브라우저 Web Worker에서 하기. 시드가 고정이라 결과가 같습니다. 단, `reference`가 번들에 노출됩니다.
3. 클라이언트 방어 코드
   - `res.ok` 확인과 JSON 파싱 실패 시 2~3회 자동 재시도(지수 백오프)
   - 실패 문구를 "서버 문제로 테스트를 불러오지 못했어요. 코드 문제가 아니니 다시 시도해 주세요"처럼 바꾸고, 원본 에러 메시지는 노출하지 않기
   - 받은 테스트는 메모리나 Cache API에 보관해서 재제출 때 다시 받지 않기

**완료 기준**
- [ ] 16문제를 쉬지 않고 연속 제출해도 "테스트를 불러오지 못했어요"가 0건
- [ ] 테스트 데이터 응답에 캐시 헤더가 있고, 재요청이 캐시에서 응답
- [ ] JSON 파싱 에러 원문이 사용자 화면에 노출되지 않음

### 2. [P0] Worker 리소스 한도 초과 (Error 1102 / HTTP 500)

**증상**
- 페이지 이동 중 Cloudflare 기본 에러 화면 "Error 1102 – Worker exceeded resource limits"가 뜹니다.
- 발생 확인한 경로: `/problems/compress-string`, `/problems/temperature-gap`, `/problems/stair-ways`, `/problems/maze-escape`, `/problems/top-word`, `/learn/arrays`, `/learn/dp`, `/dashboard`, 404 페이지
- 2.5초 간격으로 연속 이동했을 때 10번 중 5번이 1102였습니다. 나머지 5번도 화면은 정상인데 **HTTP 상태는 500**이었습니다.
- RSC 프리페치(`?_rsc=...`) 요청에서도 500/503이 발생했습니다.
- 요청을 멈추고 약 60초 지나면 회복됩니다. tests API를 여러 번 호출한 직후 특히 잘 발생했습니다.

**원인 추정**
- 1번 작업으로 isolate가 CPU·메모리 한도를 넘기면, 같은 isolate가 처리하는 다른 페이지 요청까지 실패하는 것으로 보입니다.
- 레슨과 문제 페이지는 `generateStaticParams`로 정적 생성인데도 500/1102가 납니다. 따라서 정적 결과가 Worker를 거쳐 서빙되고 있고, 그 Worker가 죽어 있는 상태로 판단됩니다.

**해결 방향**
1. 1번 해결 (가장 효과가 클 것으로 예상)
2. `src/lib/content/problems.ts`의 `import "server-only"` 모듈이 페이지 번들마다 `generate`/`reference`까지 끌고 오는지 확인하기. 공개 데이터(`toPublic`)만 쓰는 페이지와 분리합니다.
3. 정적 페이지가 Worker 대신 에셋으로 서빙되도록 OpenNext 캐시 설정 점검하기 (`open-next.config.ts`의 incremental cache 등)
4. `wrangler tail`과 대시보드(Workers → Logs / Metrics)에서 `exceededCpu` / `exceededMemory` 및 500 원인 확인하기 (`observability`는 이미 켜져 있음)
5. Cloudflare 기본 에러 대신 앱 에러 페이지(`app/error.tsx`, `app/global-error.tsx`)로 안내하기

**완료 기준**
- [ ] 모든 페이지를 1초 간격으로 2바퀴 돌아도 1102 / 500 / 503이 0건
- [ ] 정상 화면의 HTTP 상태가 200
- [ ] Workers 로그에 `exceededCpu` / `exceededMemory` 없음

### 3. [P1] 에디터의 긴 줄 때문에 페이지 레이아웃이 깨짐

- 한 줄이 아주 긴 코드를 넣으면 페이지 전체 폭이 늘어납니다. 데스크톱 1280px 화면에서 1265px → 3429px, 모바일 390px 화면에서 375px → 1519px이 됐습니다.
- 지문 영역이 화면 밖으로 밀리거나 오른쪽이 잘립니다. 기본 템플릿 코드에서는 정상입니다.
- 원인 추정: flex/grid 자식의 기본값 `min-width: auto` 때문에 CodeMirror의 긴 줄 폭만큼 부모가 늘어납니다.
- 해결 방향
  - 에디터를 감싼 flex/grid 아이템에 `min-w-0`(필요하면 `overflow-hidden`) 추가
  - grid라면 `minmax(0, 1fr)` 사용
  - 에디터 내부는 `.cm-scroller`가 가로 스크롤되게 두거나 `EditorView.lineWrapping` 적용
- [ ] 400자짜리 한 줄 코드를 넣어도 `document.documentElement.scrollWidth === clientWidth`

### 4. [P2] Java 채점 안내 불일치

- 무료 플랜 배포라 Java는 "준비 중"으로 비활성화되는데, 이건 의도한 동작입니다.
- 하지만 홈의 "즉시 채점" 카드에는 "Java는 격리된 서버 샌드박스에서 채점해요"라고 적혀 있습니다. 문제 하단에도 "Java는 표준 출력을 채점합니다"라고 나옵니다.
- 해결: `NEXT_PUBLIC_JAVA_JUDGE`가 꺼져 있으면 홈과 문제 하단 문구를 "Java 채점은 준비 중(작성·저장만 가능)"으로 바꾸고, 언어 선택 옵션에 `(준비 중)`을 표시합니다.

### 5. [P2] 초기화 버튼에 확인 없음

- 누르면 확인 없이 작성한 코드가 템플릿으로 바뀝니다. Ctrl+Z로 되돌릴 수는 있습니다.
- 해결: 현재 코드가 템플릿과 다를 때만 확인창을 띄우거나, "되돌리기" 토스트를 제공합니다.

### 6. [P3] 사소한 개선

- [ ] 문제 목록 링크의 접근성 이름이 `해결` / `미시도`로만 읽힙니다. 예: `aria-label="일교차 구하기 (입문) - 미시도"`
- [ ] 404 페이지 `<title>`이 기본 사이트 제목 그대로입니다. 예: "페이지를 찾을 수 없어요 · codeIO"
- [ ] 예제 복사 버튼은 동작하지만 시각적 피드백이 확인되지 않습니다. 1~2초간 "복사됨"을 표시합니다.

> 참고: 숨김 테스트의 기대 출력이 `/api/problems/<slug>/tests`로 공개되는 점은 위 설계 메모대로 브라우저 채점의 알려진 한계라 목록에서 제외했습니다.

### 정상 동작 확인한 것

- 홈, 학습, 내 진도, 8개 챕터, 16문제 페이지 로딩과 링크
- 레슨의 JS ↔ Java 예제 전환, `<StepViz>` 이전/다음(1~5단계)
- 힌트 순차 공개
- JS 채점의 AC / WA / CE(문법 에러, `solution` 없음) / RE / TLE(무한루프 약 1초) 구분. N=100,000 입력에서 `Math.max(...arr)` 스택 오버플로도 RE로 잡습니다.
- 16문제 정답 코드 제출 전부 통과 (테스트 데이터 정합성 OK)
- ⌘/Ctrl+Enter 실행, 문제·언어별 자동 저장, 새로고침 후 코드와 언어 유지
- 진도
  - 오답 제출 → "시도 중", 정답 → "해결" + 다음 문제 링크
  - 해결 후 오답을 내도 "해결" 유지
  - 전체 해결 시 완료 문구 표시
- 404 페이지 (Worker가 정상일 때)
