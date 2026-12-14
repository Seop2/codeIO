// MDX 전역 컴포넌트: https://nextjs.org/docs/app/api-reference/file-conventions/mdx-components
import type { MDXComponents } from "mdx/types";
import { StepViz } from "@/components/step-viz";
import { CodeTabs } from "@/components/code-tabs";

const components: MDXComponents = { StepViz, CodeTabs };

export function useMDXComponents(): MDXComponents {
  return components;
}
