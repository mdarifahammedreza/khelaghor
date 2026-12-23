import { PageTransition } from "@/components/motion/PageTransition";

// Unlike layout.tsx, a template is created again on every navigation, so the page animates in each time.
export default function RootTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
