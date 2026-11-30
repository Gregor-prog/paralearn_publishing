import React from "react";
import Layout from "../components/Layout";
import BarcodeGenComponent from "../components/barcodeGenComp";

export default function BarcodeGenPage() {
  return (
    <Layout
      seo={{
        title: "Free ISBN Barcode Generator | Parakletus Publishing",
        description:
          "Turn any ISBN-10 or ISBN-13 into a print-ready EAN-13 barcode for your book's back cover. Validated, free, and downloadable as SVG or PNG.",
        path: "/barcode-gen",
      }}
    >
      <BarcodeGenComponent />
    </Layout>
  );
}
