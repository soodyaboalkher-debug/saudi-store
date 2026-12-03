
import { useAuth } from "../context/AuthContext";
import Card from "../components/Card";
import { useWish } from "../context/WishContext";
import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  MapPin,
  UserRound,
  LogOut,
 
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { useState, useEffect,useRef   } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

export default function Account() {

  // wish list 1
  const {wishListItem ,wishLoading,wishError ,deleteAllWish ,wishActionLoading ,retryWish} = useWish();

  let navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");

  const { user, loading } = useAuth();

  const menuItems = [
    { label: "Dashboard", id: "dashboard", icon: LayoutDashboard },
    { label: "My Orders", id: "myorders", icon: ShoppingBag },
    { label: "Wishlist", id: "wishlist", icon: Heart },
    { label: "Addresses", id: "addresses", icon: MapPin },
    { label: "Profile", id: "profile", icon: UserRound },
  ];

  


  // Orders States
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersError, setMyOrdersError] = useState("");
  const [myOrdersLoading, setMyOrdersLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(null);
  const [logoutLoading,setLogoutLoading] = useState(false);
  const cancelRequestRef = useRef(null);

  // Get User Orders
  useEffect(() => {

    let isActive = true;

    const getOrders = async () => {

   

      if (!user?.id) {
        setMyOrders([]);
        setMyOrdersError("");
        setMyOrdersLoading(false);
        return;
      }

      try {
        setMyOrders([]);
        setMyOrdersError("");
        setMyOrdersLoading(true);
        
        

        const { data, error } = await supabase
          .from("orders")
          .select(`
            id,
            created_at,
            full_name,
            status,
            subtotal,
            shipping,
            total,
            order_items (
              id,
              quantity,
              price,
              product_variants (
                sizes (name),
                products (
                  id,
                  name,
                  image_url
                )
              )
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

          

         if (error) {
          throw error;
         }

         if(isActive){
         setMyOrders(data ?? []);
         }

         

      } catch (err) {

        if(isActive){
        console.error("Error in get orders:", err.message);
        setMyOrdersError(err.message);
        }

      } finally {

        if(isActive){
        setMyOrdersLoading(false);
        }

      }

    };

    getOrders();

    return ()=> {
      isActive = false;
    };

  }, [user?.id]);

  // cancel order
  const handleCancelOrder = async(order)=>{

  if(order.status !== "pending"){
    return;
  }


  const confirmed = window.confirm("are you sure went to cancel the order ?");

  if(!confirmed) return;

  if (cancelRequestRef.current !== null) return;

  cancelRequestRef.current = order.id;

  try{
  setCancelLoading(order.id);
   
   const {error} = await supabase.rpc("cancel_order",{p_order_id :order.id,})

   if(error){
    throw error;
   }

   setMyOrders((prev) =>
   prev.map((item) =>
    item.id === order.id
      ? { ...item, status: "cancelled" }
      : item
  )
  );

    alert("Order cancelled successfully");

  }catch(err){
    console.error("Cancel order error:", err);
    alert("Something went wrong. Please try again.");

  }
  finally{

    cancelRequestRef.current = null;
    setCancelLoading(null);
    
  }


  };

 

  // logout function
  const handleLogout = async()=>{

    try{
    
      setLogoutLoading(true);
      const {error} = await supabase.auth.signOut();

      if(error){
        throw error;
      }

      navigate('/login')
    }
    catch(err){
      console.log(err.message);

      if(err){alert(err.message)};
    }finally{
      setLogoutLoading(false);
    }
  }


  // Page Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <p className="text-sm tracking-widest text-[#A39585]">
          LOADING...
        </p>
      </div>
    );
  }

  if(!user) return null;


  return (

    <main className="min-h-screen bg-[#F7F5F0] px-5 pt-24 pb-20 sm:px-10 lg:px-16">


      {/* Page Heading */}
      <div className="mb-8 border-b border-[#E5DED3] pb-6">

        <p className="mb-4 text-[10px] tracking-[0.35em] text-[#A39585]">
          SAUDI / ACCOUNT
        </p>

        <h1 className="font-bold text-4xl tracking-wide text-[#292824] sm:text-6xl">
          MY ACCOUNT
        </h1>

        <p className="mt-4 text-sm text-[#737373]">
          Welcome back, {user?.email}
        </p>

      </div>


      {/* Account Layout */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">


        {/* Sidebar */}
        <aside className="h-fit border border-[#E5DED3] bg-white p-5 sm:p-7">


          <div className="mb-8 border-b border-[#E5DED3] pb-6">

            <p className="text-[10px] tracking-[0.25em] text-[#A39585]">
              ACCOUNT MENU
            </p>

            <p className="mt-3 break-all text-sm font-medium text-[#292824]">
              {user?.email}
            </p>

          </div>


          <nav>
            <ul className="space-y-2">

              {menuItems.map((item) => {

                const Icon = item.icon;

                return (

                  <li key={item.id}>

                    <button
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center justify-between px-4 py-4 text-sm transition ${
                        activeTab === item.id
                          ? "bg-[#F0ECE5] text-[#292824] border-s-2 border-[#A39585]"
                          : "text-[#737373] hover:bg-[#F7F5F0] hover:text-[#292824]"
                      }`}
                    >

                      <span className="flex items-center gap-3">
                        <Icon size={17} strokeWidth={1.6} />
                        {item.label}
                      </span>

                      <ChevronRight size={15} />

                    </button>

                  </li>

                );

              })}

            </ul>
          </nav>


          {/* Sign Out */}
          <div className="mt-8 border-t border-[#E5DED3] pt-5">

            <button
              onClick={handleLogout}
              type="button"
              disabled={logoutLoading}
              className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#A34D43] transition hover:bg-[#F7F5F0] disabled:opacity-50"
            >
              <LogOut size={17} strokeWidth={1.6} />
              {logoutLoading ? "Signing Out..." : "Sign Out"}
            </button>

          </div>

        </aside>


        {/* Main Content */}
        <section className="min-h-[450px] border border-[#E5DED3] bg-white p-6 sm:p-10">


          {/* Section Heading */}
          <div className="mb-8 border-b border-[#E5DED3] pb-6">

            <p className="text-[10px] tracking-[0.3em] text-[#A39585]">
              SAUDI / ACCOUNT
            </p>
            <h2 className="mt-3 text-2xl font-medium text-[#292824] sm:text-3xl">
              {menuItems.find(item => item.id === activeTab)?.label || "Dashboard"}
            </h2>

        

          </div>


          {/* Dashboard */}
          {activeTab === "dashboard" && (

            <p className="text-sm text-[#737373]">
              Welcome to your account dashboard.
            </p>

          )}


          {/* My Orders */}
          {activeTab === "myorders" && (

            <div className="w-full">


              {/* Loading */}
              {myOrdersLoading && (

                <div className="flex min-h-[200px] flex-col items-center justify-center gap-4">

                  <LoaderCircle className="h-8 w-8 animate-spin text-[#A39585]" />

                  <p className="text-sm text-[#737373]">
                    Loading orders...
                  </p>

                </div>

              )}


              {/* Error */}
              {myOrdersError && (

                <div className="py-6 text-center text-sm text-red-600">
                  {myOrdersError}
                </div>

              )}


              {/* Empty Orders */}
              {!myOrdersLoading && !myOrdersError && myOrders.length === 0 && (

                <p className="py-10 text-center text-sm text-[#737373]">
                  You haven't placed any orders yet.
                </p>

              )}


              {/* Orders List */}
              {!myOrdersLoading && !myOrdersError && myOrders.length > 0 && (

                <div className="flex flex-col gap-8">


                  {/* First Map: Orders */}
                  {myOrders.map((order) => (

                    <div
                      key={order.id}
                      className="border border-[#E5DED3] p-5 sm:p-7"
                    >


                      {/* Order Information */}
                      <div className="grid grid-cols-1 gap-5 border-b border-[#E5DED3] pb-6 sm:grid-cols-2">
                        
                  

                        <div>

                        {order.status === "pending" && (
                          <button
                            type="button"
                            disabled={cancelLoading !== null}
                            onClick={() => handleCancelOrder(order)}
                            className="uppercase text-[15px] font-bold text-red-600 
                            py-2 px-4 border-black border-[1px] disabled:opacity-50 hover:text-black"
                          >
                            {cancelLoading === order.id ? "Cancelling..." : "Cancel"}
                          </button>
                        )}

                          <p 
                          className="text-[10px] tracking-widest text-[#A39585] mt-3"
                          >
                            ORDER NUMBER
                          </p>

                          <p className="mt-2 break-all text-xs text-[#292824]">
                            {order.id}
                          </p>

                        </div>


                        <div>
                          <p className="text-[10px] tracking-widest text-[#A39585]">
                            ORDER DATE
                          </p>

                          <p className="mt-2 text-sm text-[#292824]">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>


                        <div>
                          <p className="text-[10px] tracking-widest text-[#A39585]">
                            CUSTOMER
                          </p>

                          <p className="mt-2 text-sm text-[#292824]">
                            {order.full_name}
                          </p>
                        </div>


                        <div>
                          <p className="text-[10px] tracking-widest text-[#A39585]">
                            ORDER STATUS
                          </p>

                          <p
                          
                          className="mt-2 text-sm uppercase text-[#292824]"
                          >
                            {order.status}
                          </p>
                        </div>



                      </div>

                      
                   


                      {/* Order Items */}
                      <div className="flex flex-col gap-6 py-6">


                        {/* Second Map: Products */}
                        {order.order_items?.map((item) => {

                          const product = item.product_variants?.products;
                          const size = item.product_variants?.sizes;

                          return (

                            <div
                              key={item.id}
                              className="flex items-center gap-4"
                            >


                              <img
                                src={product?.image_url}
                                alt={product?.name || "Product"}
                                className="h-24 w-20 bg-[#F7F5F0] object-cover"
                              />


                              <div className="min-w-0 flex-1">

                                <h4 className="text-sm font-medium text-[#292824]">
                                  {product?.name || "Product unavailable"}
                                </h4>

                                <p className="mt-2 text-xs text-[#737373]">
                                  Size: {size?.name || "N/A"}
                                </p>

                                <p className="mt-1 text-xs text-[#737373]">
                                  Quantity: {item.quantity}
                                </p>

                                <p className="mt-2 text-sm text-[#292824]">
                                  {Number(item.price).toFixed(2)} EGP
                                </p>

                              </div>


                              <p className="text-xs font-medium text-[#292824]">
                                {(Number(item.price) * item.quantity).toFixed(2)} EGP
                              </p>


                            </div>

                          );

                        })}


                      </div>


                      {/* Order Summary */}
                      <div className="border-t border-[#E5DED3] pt-5">


                        <div className="flex justify-between text-sm text-[#737373]">

                          <span>Subtotal</span>

                          <span>
                            {Number(order.subtotal).toFixed(2)} EGP
                          </span>

                        </div>


                        <div className="mt-3 flex justify-between text-sm text-[#737373]">

                          <span>Shipping</span>

                          <span>
                            {Number(order.shipping).toFixed(2)} EGP
                          </span>

                        </div>


                        <div className="mt-4 flex justify-between border-t border-[#E5DED3] pt-4">

                          <span className="font-medium text-[#292824]">
                            Total
                          </span>

                          <span className="font-medium text-[#292824]">
                            {Number(order.total).toFixed(2)} EGP
                          </span>

                        </div>


                      </div>


                    </div>

                  ))}


                </div>

              )}

            </div>

          )}


          {/* Wishlist */}
          
          {activeTab === "wishlist" && (
           <div className="w-full">

            {wishLoading && (
              <div>
               <LoaderCircle className="animate-spin" />
              </div>
            )}

            {!wishLoading && wishError && (
              <>
                <div>
                  {wishError}
                </div>
                <button
                onClick={retryWish}
                className="py-2 px-4 border">
                  retry
                </button>
              </>
            )}
         

            {!wishLoading &&
              !wishError &&
              wishListItem.length === 0 && (
                <div>
                  <h1 className="mb-9">WISH LIST IS EMPTY</h1>
                  <Link 
                  className="bg-black py-2 px-4 text-white hover:bg-black/50"
                  to="/products">
                    GO TO PRODUCTS
                  </Link>
                </div>
            )}

            {wishListItem.length > 0 && (
            <button
                className="py-2 px-4 bg-black rounded-lg text-white hover:bg-red-900 text-xs mb-3"
                onClick={deleteAllWish}
                disabled={
                    wishLoading ||
                    wishActionLoading !== null ||
                    wishListItem.length === 0
                }
            >
                {wishActionLoading === "delete-all"
                    ? "Clearing..."
                    : "Clear Wishlist"}
            </button>
            )}


            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {wishListItem.map(wish =>
                <Card product={wish} key={wish.id}/>
              )}
            </div>

           </div>
          )}


          {/* Addresses */}
          {activeTab === "addresses" && (
            <h3 className="text-lg text-[#292824]">
              MY ADDRESSES
            </h3>
          )}


          {/* Profile */}
          {activeTab === "profile" && (
            <h3 className="text-lg text-[#292824]">
              MY PROFILE
            </h3>
          )}


        </section>

      </div>

    </main>

  );

}
