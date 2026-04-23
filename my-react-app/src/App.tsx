import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import CreateProject from "./pages/CreateProject";

const App: React.FC = () => (
  <WalletProvider>
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/create" element={<CreateProject />} />
      </Routes>
    </BrowserRouter>
  </WalletProvider>
);

export default App;