export default function AltUILayout({ children }: LayoutProps<"/alt-ui">) {
  return <div className="flex flex-col flex-1">{children}</div>;
}
