import type { ReactNode } from "react";

import { BarraAbas } from "@/components/barra-abas";

export default function LayoutAbas({ children }: { children: ReactNode }) {
  return (<><main className="min-h-dvh px-5 pt-3 pb-32">{children}</main><BarraAbas /></>);
}
