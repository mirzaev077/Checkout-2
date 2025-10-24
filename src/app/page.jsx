import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Showcase from "./components/Showcase";
import SubNavbar from "./components/SubNavbar";
import Products from "./components/Products";

export default function Home() {
  return (
    <div>
      <Navbar />
      <SubNavbar/>
      <Showcase />
      <Products />
    </div>
  );
}
