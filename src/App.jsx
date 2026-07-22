import React from 'react'
import './assets/App.css'
import { Route, Routes, BrowserRouter } from "react-router-dom"
import Home from './pages/Home'
import About from './pages/About'
import Service from './pages/service'
import Contact from './pages/Contact'
import BarcodeGen from './pages/barcode-gen'
import Blog from './pages/Blog'
import Article from './pages/Article'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Service />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/barcode-gen" element={<BarcodeGen />} />
        <Route path="/tools" element={<BarcodeGen />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/article" element={<Article />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
