import { notFound } from "next/navigation";

export default function DevOnlyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const allowed =
    process.env.NODE_ENV === "development" &&
    process.env.ENABLE_SCREEN_DIRECTORY === "true";

  if (!allowed) {
    notFound();
  }

  return <>{children}</>;
}
