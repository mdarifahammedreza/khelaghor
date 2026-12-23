import { PageTransition } from "@/components/motion/PageTransition";

// Sits inside the dashboard layout: the sidebar stays still and only the page content animates.
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
