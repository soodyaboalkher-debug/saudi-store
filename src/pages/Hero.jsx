
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Hero = () => {

  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <section
      id="hero"
      className="grid min-h-[calc(100svh-64px)] w-full grid-cols-1 bg-[#F7F5F0] md:grid-cols-2 mt-19"
    >
      {/* Text */}
      <div className="flex flex-col items-start justify-center px-6 py-4 sm:px-10 md:py-4 lg:px-16">

        <p className="mb-8 text-xs font-medium uppercase tracking-[0.35em] text-[#A39585]">
          {t("hero.eyebrow")}
        </p>

        <h1
          className="max-w-xl text-4xl font-normal leading-tight mb-8
          tracking-tight text-black sm:text-5xl lg:text-6xl xl:text-7xl"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {t("hero.title")}
          <span className="mt-2 block text-[#A39585]">
            {t("hero.subtitle")}
          </span>
        </h1>

        <p className="mt-6 max-w-sm text-sm leading-7 text-[#737373] sm:text-base mb-6">
          {t("hero.description")}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">

          <Link
            to="/products"
            className="group inline-flex items-center justify-center gap-4 border border-[#171717] bg-[#171717] px-6 py-4 text-xs font-medium uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-black/80 sm:px-8"
          >
            {t("hero.shop")}
            <span className={`transition-transform duration-300 ${isArabic ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}>
              {isArabic ? "←" : "→"}
            </span>
          </Link>

          <Link
            to="/#"
            className="group inline-flex items-center justify-center 
            gap-3 border-b border-[#171717] px-2 py-4 text-xs 
            font-medium uppercase tracking-[0.18em] text-[#171717] hover:text-black/40"
          >
            {t("hero.story")}
            <span>
              {isArabic ? "←" : "→"}
            </span>
          </Link>

        </div>

        <p className="mt-10 text-[10px] tracking-[0.3em] text-[#A39585]">
          {t("hero.tagline")}
        </p>
      </div>

      {/* Image */}
      <div className="relative h-[65svh] min-h-[400px] overflow-hidden md:h-full md:min-h-[calc(100svh-64px)]">
        <img
          src="/heronew1.jpg"
          alt="SAUDI men's collection"
          className="absolute inset-0 h-full w-full object-cover object-[45%_center] md:object-center"
        />

        <div className="absolute inset-0 bg-black/10" />

        <div className={`absolute bottom-8 text-white md:bottom-10 ${isArabic ? "right-6 md:right-10" : "left-6 md:left-10"}`}>
          <p className="text-xs tracking-[0.3em]">
            SAUDI — MODERN ESSENTIALS
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
