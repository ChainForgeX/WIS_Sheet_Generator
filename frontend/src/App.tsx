import Navbar from "./components/Navbar";
import Home from "./pages/Home";

/** App shell: persistent navbar plus the single-page home view. */
export default function App() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-muted)]">
      <Navbar />
      <Home />
    </div>
  );
}
