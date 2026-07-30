import { RolesMatrix } from "./roles-matrix";

export default function RolesPage() {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-xl tracking-tight">Roles &amp; permissions</h2>
        <p className="text-sm text-muted-foreground">Control what each role can see and do. Owner access is fixed.</p>
      </div>
      <RolesMatrix />
    </div>
  );
}
