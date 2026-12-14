// JS 제출 시에만 숨김 테스트를 내려준다. 브라우저 채점의 한계라 완전히 숨길 수는 없다(기획서 참고).
// Route Handler: https://nextjs.org/docs/app/getting-started/route-handlers
import { getHiddenTests } from "@/lib/content/problems";

export async function GET(_req: Request, ctx: RouteContext<"/api/problems/[slug]/tests">) {
  const { slug } = await ctx.params;
  const tests = getHiddenTests(slug);
  if (!tests) return Response.json({ error: "NOT_FOUND" }, { status: 404 });
  return Response.json({ tests }, { headers: { "cache-control": "private, no-store" } });
}
