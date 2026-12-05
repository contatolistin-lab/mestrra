import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";
import type { BusinessData } from "@/lib/business.functions";
import { ProfileForm } from "./forms";

export function Onboarding({ data }: { data: BusinessData }) {
  const open = !data.profile?.business_name;

  return (
    <Dialog open={open} onOpenChange={() => undefined}>
      <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center gap-2 text-info text-xs font-bold uppercase tracking-wide">
          <Sparkles size={15} /> Primeiro acesso
        </div>
        <DialogTitle>Bem-vindo à mestrra</DialogTitle>
        <DialogDescription>
          Conte um pouco sobre o seu negócio para calibrarmos sua esteira, sua hora técnica e suas
          sugestões de preço.
        </DialogDescription>
        <ProfileForm data={data} />
      </DialogContent>
    </Dialog>
  );
}
