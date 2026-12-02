import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="grid min-h-screen place-items-center bg-[#fafaf8] p-6 text-center">
    <div>
      <p className="mb-2 text-6xl font-semibold tracking-tight">404</p>
      <p className="mb-6 text-lg text-steel-5">Essa página não existe.</p>
      <Button asChild size="lg">
        <Link to="/">Voltar ao início</Link>
      </Button>
    </div>
  </div>
);

export default NotFound;
