import RootLayout, { rootMetadata } from "@/components/RootLayout";

export const metadata = rootMetadata;
export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="en">{children}</RootLayout>;
}
