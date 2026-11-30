import React from "react";
import Navbar from "./Navbar";
import Footer from "./footer";
import SEO from "./SEO";

export default function Layout({ seo, children }) {
  return (
    <div className="page">
      <SEO {...seo} />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
