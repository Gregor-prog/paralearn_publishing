import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import NotFoundMessage from "@/components/site/NotFoundMessage";

export default function NotFound() {
  return (
    <div className="page">
      <Navbar />
      <main id="main">
        <NotFoundMessage />
      </main>
      <Footer />
    </div>
  );
}
