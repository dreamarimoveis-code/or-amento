import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    position="top-center"
    offset={64}
    mobileOffset={64}
    duration={3200}
    toastOptions={{
      classNames: {
        toast: "!border-0 !bg-ink !text-white !font-medium !text-[15px] !rounded-xl !shadow-pop",
        description: "!text-steel-3",
      },
    }}
    {...props}
  />
);

export { Toaster, toast };
