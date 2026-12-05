
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LoaderCircle ,Search } from "lucide-react";
import { supabase } from "../supabase";
import Card from "../components/Card";
import { useTranslation } from "react-i18next";

function Products() {

  const { t , i18n } = useTranslation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  
  
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search ,setSearch]=useState('');

  
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');



  const min = appliedMinPrice === '' ? -Infinity : Number(appliedMinPrice);
  const max = appliedMaxPrice === '' ? Infinity : Number(appliedMaxPrice);



  const [searchParams, setSearchParams] = useSearchParams();

  const categorySlug = searchParams.get("category");

  const matchedCategory = categories.find(
    (cat) => cat.slug === categorySlug
  );
 
  
  useEffect(()=>{

    if(minPrice === '' && maxPrice === ''){
      setAppliedMinPrice('');
      setAppliedMaxPrice('');
    }

  },[minPrice ,maxPrice]);


// لو الكاتيجورى سلوج موجود هاتلي الاي دي الخاص بالكاتيجورى المطابق فقط 
  const selectedCategory = categorySlug
    ? matchedCategory?.id
    : "all";


  // Filter products
  const hasPriceFilter =
  appliedMinPrice !== '' || appliedMaxPrice !== '';

  

 const filtredProducts = products.filter((product) => {

  const productName = i18n.language === "ar"
    ? product.name_ar
    : product.name;

  // Search condition
  const matchesSearch = productName
    ?.toLowerCase()
    .includes(search.trim().toLowerCase());

  // Price condition
  const matchesPrice = hasPriceFilter
    ? (product.product_variants?.some((variant) => {
        return (
          variant.stock > 0 &&
          Number(variant.price) >= min &&
          Number(variant.price) <= max
        );
      }) ?? false)
    : true;

  return matchesSearch && matchesPrice;
  });



  // get categories from supabase
  useEffect(() => {
    const getCategories = async () => {
      try {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("id", { ascending: true });

        if (error) throw error;

        setCategories(data ?? []);
      } catch (err) {
        console.error(err);
        setError("products.categoriesError");
      } finally {
        setCategoriesLoading(false);
      }
    };

    getCategories();
  }, []);

  // get products from supabase
  useEffect(() => {
    if (categoriesLoading) return;

    let isActive =true;

    const getProducts = async () => {
      setLoading(true);
      setError("");

      if (categorySlug && !matchedCategory) {

        if (isActive){
        setProducts([]);
        setError("products.categoryNotFound");
        setLoading(false);
        return;
        }
      }

      try {
        let query = supabase
          .from("products")
          .select(
            `*,
            product_variants(
            price,
            stock
            )`
          )
          .order("id", { ascending: true });

        if (selectedCategory !== "all") {
          query = query.eq("category_id", selectedCategory);
        }

        const { data, error } = await query;

        if(!isActive) return;

        if (error) throw error;

        

        
        // داله بتحفظ البينات بعد محدثناها باضافه اقل سعر لزوم الفلتره
        const productsWithPrice= 
          (data ?? []).map((product)=>{

            // هاتلي كل القطع اللى مخزونها اكبر من الزيرو
           const availableVariant = product.product_variants.filter((variant)=> variant.stock > 0  );

           // شوف كام قطعه رجعت من الافيلابول فاريانت لو رجع قطع ستوكها اكبر من الصفر 
           //واعمل عليهم ماب ورجعلي القطعه التي تحتوى علي اقل سعر
           const minPrice = availableVariant.length > 0 
           ?Math.min(...availableVariant.map(variant => Number(variant.price))) : null;


           // وفي الاخر فكك البروداكت الواحده وحطلي فيها الماين برايس 
           return {...product , minPrice};

          });

        // حدث ستات اللى بتحفظ البينات وحدثها خليها تساوى المنتجات اللى جايه من الداتا بس محدثه
        setProducts(productsWithPrice);
        
         
        


      } catch (err) {
        console.error(err);

        if(isActive) { 
          setError(
          "An error occurred while retrieving data. Please try again."
        );
        }
        
      } finally {

        if(isActive){

          setLoading(false);

        }
        
      }
    };
    getProducts();

    return ()=>{isActive = false;}

    
  }, [
    categoriesLoading,
    categorySlug,
    matchedCategory,
    selectedCategory,
    retry,
  ]);

 


  
  

  
  
 

  return (
    <div className="mt-20 min-h-screen px-8 bg-[#F7F5F0]">

      {/* المقدمة */}
      <div className="flex flex-col items-start justify-center">
        <p
          className="pt-8 text-4xl font-light tracking-[0.11em] text-black sm:text-5xl sm:tracking-[0.2em] md:text-7xl"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {t("products.title")}
        </p>

        <p className="mt-3 text-sm font-normal tracking-wide text-[#737373] sm:text-base">
          {t("products.description")}
        </p>
      </div>



      <div className="flex flex-col gap-5 pt-6 lg:flex-row lg:items-center lg:justify-between">

        {/* navbar categories */}
        <nav className="flex flex-wrap items-center justify-center gap-4 px-2 text-black sm:gap-8">

          <button
            onClick={() => setSearchParams({})}
            className={`border-b py-2 text-sm tracking-wide transition-all duration-300 ${
              selectedCategory === "all"
                ? "border-[#A39585] text-[#A39585]"
                : "border-transparent text-[#737373] hover:border-[#A39585] hover:text-[#A39585]"
            }`}
          >
           {t("products.all")}
          </button>

          {categories.map((cate) => {
          const categoryName = i18n.language === "ar"
          ? cate.name_ar : cate.name

          return(
            <button
              key={cate.id}
              onClick={() =>
                setSearchParams({ category: cate.slug })
              }
              className={`border-b px-3 py-2 text-sm tracking-wide transition-all duration-300 ${
                selectedCategory === cate.id
                  ? "border-[#A39585] text-[#A39585]"
                  : "border-transparent text-[#737373] hover:border-[#A39585] hover:text-[#A39585]"
              }`}
            >
              {categoryName}
            </button>
          )
          }
          )}

        </nav>

    
        <div  className=" flex items-center justify-center ">
         <Search className="text-[#A39585]"/>
         <input type="text"
         value={search} 
         onChange={(e)=>setSearch(e.target.value)}
         placeholder={t("products.search")}
         className="focus:outline-none focus:ring-0" />
        </div>


        {/* priceFilter */}
        <div className="flex items-center justify-center gap-3 px-4">

          <span className="text-[10px] font-medium uppercase tracking-widest text-[#737373]">
            {t("products.price")}
          </span>

          <div className="flex items-center gap-2">

            <input
              
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              type="number"
              placeholder={t("products.min")}
              className="w-20 border-b border-[#D8D0C5] bg-transparent 
              px-2 py-2 text-sm text-[#171717] outline-none transition 
              placeholder:text-[#A39B90] focus:border-[#A39585]"
            />

            <span className="text-xs text-[#A39585]">—</span>

            <input
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              type="number"
              placeholder={t("products.max")}
              className="w-20 border-b border-[#D8D0C5]
              bg-transparent px-2 py-2 text-sm text-[#171717] 
              outline-none transition placeholder:text-[#A39B90]
              focus:border-[#A39585]"
            />

            <button
              onClick={() => {
                setAppliedMinPrice(minPrice);
                setAppliedMaxPrice(maxPrice);
              }}
              className="uppercase text-xs bg-black text-white py-2 px-4 hover:cursor-pointer"
            >
              {t("products.apply")}
            </button>


          </div>

        </div>

      </div>



 
      { categoriesLoading || loading ? (
      <div
        className="flex bg-[#F7F5F0] flex-col items-center justify-center gap-3 text-center text-zinc-500 pt-6"
        role="status"
      >
        <LoaderCircle className="h-10 w-10 animate-spin text-[#A39585]" />
        <p className="text-sm tracking-wide">
         {t("products.loading")}
        </p>
      </div>
      ):
      error ? 
      (

      <div className="flex flex-col items-center justify-center gap-4 text-center bg-[#F7F5F0]">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => {
            setRetry((old) => old + 1);
            if (categories.length === 0) {
              setCategoriesLoading(true);
            }
          }}
          className="border border-[#A39585] px-5 py-2 text-sm transition hover:bg-[#E7E2D9]"
        >
          {t("products.retry")}
        </button>
      </div>
      ):
      filtredProducts.length === 0 ?
      ( <div className="flex items-center justify-center bg-[#F7F5F0] pt-6">
          <p className="text-center text-zinc-500">
             {t("products.empty")}
          </p>
        </div>
      ):(

        <div 
        className="
        mx-auto grid max-w-7xl grid-cols-1 gap-6
        px-6 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4
        "
        >
        {filtredProducts.map((product) => (
          <Card key={product.id} product={product} />
        ))}
      </div>
      )
    
    
    }

      
    </div>
  );
}

export default Products;
