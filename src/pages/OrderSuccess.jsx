
import { Link, useParams, useLocation } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useTranslation } from "react-i18next";

export default function OrderSuccess() {

  const { t, i18n } = useTranslation();

  const { orderId } = useParams();
  const { state } = useLocation();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Get Order
  useEffect(() => {

    let isActive = true;

    const getOrder = async () => {

      try {

        setLoading(true);
        setError("");
        setOrder(null);

        // Check saved order ID
        const savedOrderId = localStorage.getItem("guestOrderId");

        if (savedOrderId !== orderId) {
          throw new Error(t("orderSuccess.orderNotFound"));
        }

        // Get phone number
        const phone =
          state?.phone || sessionStorage.getItem("guestOrderPhone");

        if (!phone) {
          throw new Error(t("orderSuccess.phoneNotFound"));
        }

        // Fetch order from Supabase
        const { data, error } = await supabase.rpc("get_order", {
          p_order_id: orderId,
          p_phone: phone.trim(),
        });

        if (error) throw error;

        if (isActive) {
          setOrder(data);
        }

      } catch (err) {

        if (isActive) {
          console.error("Error loading order:", err);
          setError(err.message || t("orderSuccess.orderError"));
        }

      } finally {

        if (isActive) {
          setLoading(false);
        }

      }

    };

    getOrder();

    return () => {
      isActive = false;
    };

  }, [orderId, state?.phone, t]);


  return (

    <main className="min-h-screen bg-[#F7F5F0] text-[#292722] mt-20">

      {/* HEADER */}

      <header className="border-b border-[#E7E2D9] px-6 py-5 text-center">

        <Link
          to="/"
          className="font-serif text-2xl tracking-[0.25em]"
        >
          SAUDI
        </Link>

      </header>


      <section className="mx-auto max-w-4xl px-5 py-14 md:py-20">

        {/* SUCCESS */}

        <div className="mb-14 text-center">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#E7E2D9]">

            <FaCheck className="text-lg text-[#827565]" />

          </div>

          <p className="mb-3 text-[10px] tracking-[0.3em] text-[#A39585]">
            {t("orderSuccess.orderConfirmed")}
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            {t("orderSuccess.thankYou")}
          </h1>

          <p className="mt-4 text-sm text-[#737373]">
            {t("orderSuccess.successMessage")}
          </p>

        </div>


        {/* ORDER CONTENT */}

        <div className="border border-[#E7E2D9] bg-[#FBFAF7]">

          <div className="flex flex-col gap-4 border-b border-[#E7E2D9] p-6 sm:flex-row sm:items-center sm:justify-between">

            <h2 className="font-serif text-xl">
              {t("orderSuccess.orderSummary")}
            </h2>


            {order && (

              <div className="space-y-3">

                <div>

                  <p className="text-xs text-[#A39585]">
                    {t("orderSuccess.orderId")}
                  </p>

                  <p className="mt-2 break-all text-sm font-medium">
                    {order.id}
                  </p>

                </div>


                <button
                  type="button"
                  onClick={async () => {

                    try {

                      await navigator.clipboard.writeText(order.id);

                      alert(t("orderSuccess.copied"));

                    } catch {

                      alert(t("orderSuccess.copyFailed"));

                    }

                  }}
                  className="border border-[#DCD5CA] px-4 py-2 text-xs tracking-wider transition hover:bg-[#E7E2D9]"
                >
                  {t("orderSuccess.copyOrderId")}
                </button>


                <div className="border-t border-[#E7E2D9] pt-3">

                  <p className="text-xs font-medium text-[#827565]">
                    {t("orderSuccess.keepOrderId")}
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-6 text-[#737373]">
                    {t("orderSuccess.keepOrderMessage")}
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-6 text-[#737373]">
                    {t("orderSuccess.lostOrderId")}
                  </p>

                </div>

              </div>

            )}

          </div>


          <div className="p-6 md:p-8">

            {loading ? (

              <p className="py-12 text-center text-sm text-stone-500">
                {t("orderSuccess.loading")}
              </p>

            ) : error ? (

              <p className="py-12 text-center text-sm text-red-600">
                {error}
              </p>

            ) : order ? (

              <div className="space-y-9">


                {/* CUSTOMER DETAILS */}

                <div>

                  <h3 className="mb-5 text-xs tracking-[0.2em] text-[#A39585]">
                    {t("orderSuccess.customerDetails")}
                  </h3>


                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    <div>

                      <p className="mb-1 text-xs text-stone-500">
                        {t("orderSuccess.name")}
                      </p>

                      <p className="text-sm">
                        {order.full_name}
                      </p>

                    </div>


                    <div>

                      <p className="mb-1 text-xs text-stone-500">
                        {t("orderSuccess.phone")}
                      </p>

                      <p className="text-sm">
                        {order.phone}
                      </p>

                    </div>


                    <div>

                      <p className="mb-1 text-xs text-stone-500">
                        {t("orderSuccess.city")}
                      </p>

                      <p className="text-sm">
                        {order.city}
                      </p>

                    </div>


                    <div>

                      <p className="mb-1 text-xs text-stone-500">
                        {t("orderSuccess.payment")}
                      </p>

                      <p className="text-sm">
                        {order.payment_method === "cod"
                          ? t("orderSuccess.cashOnDelivery")
                          : order.payment_method}
                      </p>

                    </div>


                    <div className="sm:col-span-2">

                      <p className="mb-1 text-xs text-stone-500">
                        {t("orderSuccess.address")}
                      </p>

                      <p className="text-sm">
                        {order.address}
                      </p>

                    </div>

                  </div>

                </div>


                {/* PRODUCTS */}

                <div className="border-t border-[#E7E2D9] pt-7">

                  <h3 className="mb-5 text-xs tracking-[0.2em] text-[#A39585]">
                    {t("orderSuccess.yourItems")} ({order.items.length})
                  </h3>


                  <div className="space-y-5">

                    {order.items.map((item, index) => (

                      <div
                        key={index}
                        className="flex gap-4 border-b border-[#E7E2D9] pb-5 last:border-0 last:pb-0"
                      >

                        <img
                          src={item.image_url}
                          alt={item.product_name}
                          className="h-28 w-24 bg-[#EAE5DC] object-cover"
                        />


                        <div className="flex min-w-0 flex-1 flex-col justify-center">

                          <h4 className="font-serif text-base">
                            {item.product_name}
                          </h4>

                          <p className="mt-2 text-xs text-stone-500">
                            {t("orderSuccess.size")}: {item.size}
                          </p>

                          <p className="mt-1 text-xs text-stone-500">
                            {t("orderSuccess.quantity")}: {item.quantity}
                          </p>

                          <p className="mt-2 text-xs">
                            {item.price} {t("orderSuccess.currency")} / {t("orderSuccess.perPiece")}
                          </p>

                        </div>


                        <p className="self-center text-sm font-medium whitespace-nowrap">
                          {item.price * item.quantity} {t("orderSuccess.currency")}
                        </p>

                      </div>

                    ))}

                  </div>

                </div>


                {/* TOTAL */}

                <div className="border-t border-[#E7E2D9] pt-6">

                  <div className="space-y-3 text-sm">

                    <div className="flex justify-between text-stone-500">

                      <span>{t("orderSuccess.subtotal")}</span>

                      <span>
                        {order.subtotal} {t("orderSuccess.currency")}
                      </span>

                    </div>


                    <div className="flex justify-between text-stone-500">

                      <span>{t("orderSuccess.delivery")}</span>

                      <span>
                        {order.shipping} {t("orderSuccess.currency")}
                      </span>

                    </div>


                    <div className="flex justify-between border-t border-[#E7E2D9] pt-5">

                      <span className="font-serif text-lg">
                        {t("orderSuccess.total")}
                      </span>

                      <span className="text-lg font-medium">
                        {order.total} {t("orderSuccess.currency")}
                      </span>

                    </div>

                  </div>

                </div>

              </div>

            ) : null}

          </div>

        </div>


        {/* BUTTONS */}

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">

          <Link
            to="/products"
            className="flex-1 bg-[#292722] px-8 py-4 text-center text-xs tracking-[0.15em] text-white transition hover:bg-[#A39585]"
          >
            {t("orderSuccess.continueShopping")}
          </Link>


          <Link
            to="/"
            className="flex-1 border border-[#DCD5CA] px-8 py-4 text-center text-xs tracking-[0.15em] transition hover:bg-[#E7E2D9]"
          >
            {t("orderSuccess.backHome")}
          </Link>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-[#E7E2D9] py-6 text-center">

        <p className="text-[10px] tracking-[0.2em] text-[#A39585]">
          {t("orderSuccess.footer")}
        </p>

      </footer>

    </main>

  );

}
