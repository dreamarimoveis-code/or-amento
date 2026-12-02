import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/app/common";
import { useApp } from "@/state/AppState";
import type { Company } from "@/types";

export function CompanyView() {
  const { company, setCompany } = useApp();
  const set = (k: keyof Company, v: string) => setCompany((c) => ({ ...c, [k]: v }));

  const onLogo = (f: File) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const r = Math.min(1, 400 / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * r);
      cv.height = Math.round(img.height * r);
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      set("logo", cv.toDataURL("image/png"));
      URL.revokeObjectURL(url);
      toast.success("Logo salva");
    };
    img.onerror = () => toast.error("Não consegui abrir essa imagem");
    img.src = url;
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-3.5">
        <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]">Meus dados</h2>
        <p className="text-lg text-ink-3">Seu nome e telefone aparecem no alto do PDF. Preencha uma vez só.</p>
      </div>
      <section className="grid gap-4 rounded-2xl border border-border bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-20 w-[120px] place-items-center overflow-hidden rounded-xl border border-dashed border-input bg-steel-1 text-sm text-steel-5">
            {company.logo ? <img src={company.logo} alt="Logo" className="max-h-full max-w-full" /> : "Sem logo"}
          </div>
          <div className="grid gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-input bg-white px-3.5 text-sm font-medium hover:bg-secondary">
              Escolher logo (opcional)
              <input
                type="file"
                accept="image/png,image/jpeg"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onLogo(f);
                  e.target.value = "";
                }}
              />
            </label>
            <Button size="sm" variant="danger" onClick={() => set("logo", "")}>
              Tirar logo
            </Button>
          </div>
        </div>
        <Field label="Seu nome ou nome da empresa">
          <Input value={company.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: João Silva — Construções e Reformas" />
        </Field>
        <Field label="Telefone / WhatsApp">
          <Input type="tel" inputMode="tel" value={company.phone} onChange={(e) => set("phone", e.target.value)} />
        </Field>
        <Field label={<>CPF ou CNPJ <small className="font-normal text-steel-5">(opcional)</small></>}>
          <Input value={company.doc} onChange={(e) => set("doc", e.target.value)} />
        </Field>
        <Field label={<>E-mail <small className="font-normal text-steel-5">(opcional)</small></>}>
          <Input type="email" value={company.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label={<>Cidade / endereço <small className="font-normal text-steel-5">(opcional)</small></>}>
          <Input value={company.addr} onChange={(e) => set("addr", e.target.value)} />
        </Field>
        <Field label={<>Frase no rodapé do PDF <small className="font-normal text-steel-5">(opcional)</small></>}>
          <Input value={company.foot} onChange={(e) => set("foot", e.target.value)} placeholder="Ex.: Obrigado pela preferência!" />
        </Field>
        <p className="text-[15px] text-steel-5">Salvo automaticamente neste aparelho.</p>
      </section>
    </div>
  );
}
