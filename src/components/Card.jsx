
import { FaHeart} from "react-icons/fa";
import { Link } from "react-router-dom";
import { useWish } from "../context/WishContext";
import { LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";


const Card = ({ product }) => {

  const {i18n , t} = useTranslation();
  const productName = i18n.language === "ar"
  ? product.name_ar : product.name;


  
  const { wishListItem, toggleWishList ,wishActionLoading } = useWish();


  const isActionLoading = wishActionLoading === product.id;
 

  const isWishList = wishListItem.some(
    (item) => item.id === product.id
  );



  return (
    <article className="group w-full relative">

      

      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EAE6DE]">

        <Link
          to={`/products/${product.id}`}
          aria-label={`View ${productName}`}
          className="block h-full w-full"
        >
          <img
            src={product.image_url || "/cauol.jpg"}
            alt={productName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

     

        {/* Wishlist */}
        <button
         disabled={wishActionLoading}
          onClick={() => toggleWishList(product)}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex items-center
             justify-center backdrop-blur-sm bg-transpirant p-3
             transition-all duration-300 hover:scale-110 ${
            isWishList ? "text-red-600" : "text-[#A39585]"
          }`}
        >
          {isActionLoading ? (
              <LoaderCircle className="animate-spin text-black font-bold text-slate-900" size={24} />
          ) : (
              <FaHeart size={17} />
          )}

          
          
          
        </button>


      </div>

      {/* Product Information */}
      <div className="flex items-start justify-between gap-3 pt-4">

        <div className="min-w-0">

          <Link
            to={`/products/${product.id}`}
            className="block truncate text-[13px] font-medium 
            tracking-wide text-[#262626] transition-colors hover:text-[#A39585]"
          >
            {productName}
          </Link>

         

          <p className="mt-2 text-[10px] tracking-[0.16em] text-[#999087]">
            {t("card.modern")}
          </p>

        </div>

       

        <div className="shrink-0 text-right">
          {product.minPrice !== null &&
           product.minPrice !== undefined ? (
            <>
              <span className="block text-[9px] tracking-wider text-[#999087]">
                {t("card.from")}
              </span>

              <p className="mt-1 text-xs font-medium tracking-wide text-[#262626]">
                {Number(product.minPrice).toLocaleString("en-US")} EGP
              </p>
            </>
          ) : (
            <span className="text-[10px] tracking-wide text-[#999087]">
             {t("card.outstock")}
            </span>
          )}
        </div>

        

      </div>

    </article>
  );
};

export default Card;
