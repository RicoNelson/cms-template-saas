import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-10 lg:flex">
        <p className="font-display text-2xl tracking-tight">Folio</p>
        <div className="space-y-4">
          <h1 className="max-w-lg font-display text-5xl tracking-tight text-balance xl:text-6xl">
            Run the whole operation from one calm place.
          </h1>
          <p className="max-w-md text-muted-foreground">
            Content, CRM, warehouse, procurement, and accounting — six modules, one editorial design language.
          </p>
        </div>
        <Card>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm">
              &ldquo;We replaced four internal tools with one workspace. The team actually enjoys using it, which I did not
              expect to ever say about an admin panel.&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <Avatar size="sm">
                <AvatarFallback>HS</AvatarFallback>
              </Avatar>
              <div className="text-xs">
                <p className="font-medium">Hana Sato</p>
                <p className="text-muted-foreground">Operations lead, Northwind Supply</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="relative flex items-center justify-center p-6">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
