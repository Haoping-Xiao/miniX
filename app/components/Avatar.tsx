export function Avatar({
  name,
  large = false,
}: {
  name: string;
  large?: boolean;
}) {
  const initial = (name ?? "?").charAt(0).toUpperCase();
  return (
    <div className={large ? "avatar avatar-lg" : "avatar"} aria-hidden>
      {initial}
    </div>
  );
}
