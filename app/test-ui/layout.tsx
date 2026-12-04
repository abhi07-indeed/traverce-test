export default function UILayout({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">{children}</div>;
}
