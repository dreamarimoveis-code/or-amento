import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    position="top-center"
    duration={3200}
    toastOptions={{
      classNames: {
        toast: "!border-[3px] !border-brand !bg-ink !text-brand !font-extrabold !text-base !rounded-xl",
        description: "!text-steel-3",
      },
    }}
    {...props}
  />
);

export { Toaster, toast };
