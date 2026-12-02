import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="grid min-h-screen place-items-center bg-ink p-6 text-center text-white">
    <div>
      <div className="hazard mx-auto mb-8 w-40 rounded" />
      <h1 className="mb-2 text-5xl font-extrabold text-brand">404</h1>
      <p className="mb-6 text-xl text-steel-3">Essa página não existe.</p>
      <Button asChild size="lg">
        <Link to="/">Voltar ao início</Link>
      </Button>
    </div>
  </div>
);

export default NotFound;
