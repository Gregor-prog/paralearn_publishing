import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";
import BarcodeGenComponent from "../components/barcodeGenComp";

export default function BarcodeGenPage() {
  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />
      <BarcodeGenComponent />
      <Footer />
    </div>
  );
}