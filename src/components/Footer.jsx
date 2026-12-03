import { User } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


const shopLinks =[
  { name: "All Products", path: "/products" },
  { name: "Casual", path: "/products?category=casual" },
  { name: "Suits & Blazers", path: "/products?category=suits" },
  { name: "Essential Trousers", path: "/products?category=trousers" },
  
]





export default function Footer (){

    const {user , loading} =useAuth()

return(

    <footer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 p-10 bg-[#171717] text-[#F7F5F0]">
        <div>
            <h2 className="text-2xl font-serif tracking-widest mb-4">
            SAUDI
            </h2>

            <p className="text-sm text-[#A39D94] leading-7 max-w-xs">
            Modern essentials for the modern man.
            </p>
        </div>


        <div>
            <h3 className="text-sm font-semibold tracking-widest mb-5">SHOP</h3>
            <ul className="space-y-3 flex flex-col text-sm text-[#A39D94]">

                {shopLinks.map(link => (

                  <li key={link.name}>
                    <Link 
                    to={link.path}
                    className="
                    hover:text-white transition-colors 
                    duration-300 cursor-pointer
                    "
                    >
                        {link.name}
                    </Link>
                  </li>
                ))}
          
          
            </ul>
        </div>


        <div>
            <h3 className="text-sm font-semibold tracking-widest mb-5">CUSTOMER SERVICE</h3>
            <ul className="space-y-3 text-sm text-[#A39D94]">
                <li 
                className="hover:text-white transition-colors duration-300 cursor-pointer"
                >
                    Contact Us
                </li>

                {user?.id && (
                    <li>
                        <Link to="/account">
                            Account
                        </Link>
                    </li>
                )}

                {!user?.id && (
                    <li>
                        <Link to="/myorders">
                            Track Order
                        </Link>
                    </li>
                )}
        
                <li 
                className="hover:text-white transition-colors duration-300 cursor-pointer"
                >
                    FAQs
                </li>
                <li
                 className="hover:text-white transition-colors duration-300 cursor-pointer"
                >
                    Shipping & Delivery
                </li>
                <li 
                className="hover:text-white transition-colors duration-300 cursor-pointer"
                >
                    Returns & Exchanges
                </li>
            </ul>
        </div>

        {/* icon fac insta wats */}
        <div>
            <h3 className="text-sm font-semibold tracking-widest mb-5">FOLLOW US</h3>
            <div className="flex items-center gap-5 mt-4">

                <a href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook">
                    <FaFacebookF className="text-lg text-[#A39D94] hover:text-white transition-colors" />
                </a>

                <a href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram">
                    <FaInstagram className="text-lg text-[#A39D94] hover:text-white transition-colors" />
                </a>

                <a href="https://wa.me/201000000000"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp">
                    <FaWhatsapp className="text-lg text-[#A39D94] hover:text-white transition-colors" />
                </a>

            </div>
        </div>

        <div className="col-span-full border-t border-[#34312C] mt-8 pt-6">
        <p className="text-xs text-[#A39D94]">
            © 2026 SAUDI. All Rights Reserved.
        </p>
        </div>
    </footer>
)



}