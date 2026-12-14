// 콘텐츠 검증: 예제 출력이 정답 코드와 일치하는지, 숨김 테스트가 10개 이상인지 확인한다.
// 실행: npm run check:content
import { arrays } from "../src/content/problems/arrays";
import { strings } from "../src/content/problems/strings";
import { hash } from "../src/content/problems/hash";
import { stackQueue } from "../src/content/problems/stack-queue";
import { sorting } from "../src/content/problems/sorting";
import { binarySearch } from "../src/content/problems/binary-search";
import { graph } from "../src/content/problems/graph";
import { dp } from "../src/content/problems/dp";
import { createRng, hashSeed } from "../src/lib/content/rng";

const all = [...arrays, ...strings, ...hash, ...stackQueue, ...sorting, ...binarySearch, ...graph, ...dp];
let failed = 0;
for (const p of all) {
  for (const s of p.samples) {
    const got = p.reference(s.input);
    if (got !== s.output) {
      failed++;
      console.error(`✗ ${p.slug} 예제 불일치\n  기대: ${JSON.stringify(s.output)}\n  실제: ${JSON.stringify(got)}`);
    }
  }
  const t0 = performance.now();
  const inputs = p.generate(createRng(hashSeed(p.slug)));
  inputs.forEach((i) => p.reference(i));
  const total = inputs.length + p.samples.length;
  if (total < 10) { failed++; console.error(`✗ ${p.slug} 테스트 ${total}개 (10개 이상 필요)`); }
  const kb = Math.round(inputs.reduce((a, b) => a + b.length, 0) / 1024);
  console.log(`✓ ${p.slug.padEnd(20)} tests=${total} size=${kb}KB gen=${Math.round(performance.now() - t0)}ms`);
}
console.log(`\n${all.length}문제, 실패 ${failed}건`);
process.exit(failed ? 1 : 0);
