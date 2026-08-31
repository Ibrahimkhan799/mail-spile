export function AdSlot({
  label = "Advertisement",
  paper = false,
}: {
  label?: string;
  paper?: boolean;
}) {
  return (
    <aside className={paper ? "ad-slot paper" : "ad-slot"} aria-label="Advertisement">
      {label}
      <b>AdSense slot</b>
    </aside>
  );
}
