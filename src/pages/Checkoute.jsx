
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { FaMinus, FaPlus } from "react-icons/fa";
import { useState } from "react";
import { supabase } from "../supabase";
import { useTranslation } from "react-i18next";

export default function Checkoute() {

  const { t, i18n } = useTranslation();
  const {
    cartItems,
    decreaseQuantity,
    increaseQuantity,
    clearCart,
    deleteItemCart
  } = useCart();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: "",
    phone: "",
    governorate: "",
    city: "",
    address: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const shipping = 60;

  const subtotal = cartItems.reduce(
    (total, item) => total + item.quantity * item.price,
    0
  );

  const total = shipping + subtotal;

  const inputClass =
    "w-full border-b border-stone-300 bg-transparent py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-[#A39585]";

  const labelClass =
    "text-[10px] uppercase tracking-[2px] text-stone-500";


  // تنفيذ الطلب
  const handleOrder = async () => {

    if (cartItems.length === 0) {
      alert(t("checkout.emptyCart"));
      return;
    }

    if (
      !formData.fullname.trim() ||
      !formData.phone.trim() ||
      !formData.governorate.trim() ||
      !formData.city.trim() ||
      !formData.address.trim()
    ) {
      alert(t("checkout.fillFields"));
      return;
    }

    if (formData.phone.length !== 11) {
      alert(t("checkout.invalidPhone"));
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {

      const { data, error } = await supabase.rpc(
        "create_order",
        {
          p_customer: formData,
          p_items: cartItems.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          p_payment_method: paymentMethod,
        }
      );

      if (error) throw error;

      localStorage.setItem("guestOrderId", data);

      sessionStorage.setItem(
        "guestOrderPhone",
        formData.phone
      );

      await clearCart();

      navigate(`/ordersuccess/${data}`, {
        state: { phone: formData.phone }
      });

    } catch (err) {

      console.error("Order error:", err);
      alert(err.message || t("checkout.orderError"));

    } finally {

      setIsSubmitting(false);

    }

  };


  return (

    <div className="mt-20 min-h-screen bg-[#F7F5F0] px-5 py-10 md:px-12 lg:px-20">

      {/* HEADER */}

      <div className="flex justify-between items-center border-b border-stone-300 pb-5">

        <Link
          to="/cart"
          className="text-xs tracking-widest text-stone-500 hover:text-black"
        >
          ← {t("checkout.backToBag")}
        </Link>

        <p className="text-[10px] tracking-[3px] text-stone-500">
          SAUDI / 02
        </p>

      </div>


      {/* TITLE */}

      <div className="py-12 md:py-16">

        <p className="mb-4 text-[10px] tracking-[4px] text-[#A39585]">
          {t("checkout.completePurchase")}
        </p>

        <h1 className="font-serif text-5xl tracking-tight md:text-8xl">
          {t("checkout.title")}
          <span className="text-[#A39585]">.</span>
        </h1>

        <p className="mt-5 max-w-sm text-sm leading-7 text-stone-500">
          {t("checkout.description")}
        </p>

      </div>


      {/* MAIN */}

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1.3fr_0.8fr]">

        {/* SHIPPING FORM */}

        <div>

          <div className="mb-10 flex items-center justify-between border-b border-stone-300 pb-5">

            <h2 className="font-serif text-2xl">
              {t("checkout.shippingDetails")}
            </h2>

            <span className="text-xs tracking-widest text-[#A39585]">
              01 / 02
            </span>

          </div>


          <form
            className="grid grid-cols-1 gap-x-10 gap-y-9 md:grid-cols-2"
            id="checkoute-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleOrder();
            }}
          >

            {/* FULL NAME */}

            <div className="flex flex-col gap-2">

              <label htmlFor="fullname" className={labelClass}>
                {t("checkout.fullName")}
              </label>

              <input
                id="fullname"
                type="text"
                placeholder={t("checkout.fullNamePlaceholder")}
                className={inputClass}
                value={formData.fullname}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fullname: e.target.value
                  })
                }
              />

            </div>


            {/* PHONE */}

            <div className="flex flex-col gap-2">

              <label htmlFor="number" className={labelClass}>
                {t("checkout.phoneNumber")}
              </label>

              <input
                id="number"
                type="tel"
                placeholder={t("checkout.phonePlaceholder")}
                className={inputClass}
                value={formData.phone}
                onChange={(e) => {

                  const value = e.target.value;

                  if (/^\d{0,11}$/.test(value)) {
                    setFormData({
                      ...formData,
                      phone: value
                    });
                  }

                }}
              />

            </div>


            {/* GOVERNORATE */}

            <div className="flex flex-col gap-2">

              <label htmlFor="governorate" className={labelClass}>
                {t("checkout.governorate")}
              </label>

              <input
                id="governorate"
                type="text"
                placeholder={t("checkout.governoratePlaceholder")}
                className={inputClass}
                value={formData.governorate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    governorate: e.target.value
                  })
                }
              />

            </div>


            {/* CITY */}

            <div className="flex flex-col gap-2">

              <label htmlFor="city" className={labelClass}>
                {t("checkout.city")}
              </label>

              <input
                id="city"
                type="text"
                placeholder={t("checkout.cityPlaceholder")}
                className={inputClass}
                value={formData.city}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    city: e.target.value
                  })
                }
              />

            </div>


            {/* ADDRESS */}

            <div className="flex flex-col gap-2 md:col-span-2">

              <label htmlFor="address" className={labelClass}>
                {t("checkout.fullAddress")}
              </label>

              <input
                id="address"
                type="text"
                placeholder={t("checkout.addressPlaceholder")}
                className={inputClass}
                value={formData.address}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: e.target.value
                  })
                }
              />

            </div>


            {/* PAYMENT METHOD */}

            <div className="flex flex-col gap-4 md:col-span-2">

              <h3 className={labelClass}>
                {t("checkout.paymentMethod")}
              </h3>

              <label className="flex items-center gap-3 border border-stone-300 p-4 cursor-pointer">

                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                />

                <span className="text-sm">
                  {t("checkout.cashOnDelivery")}
                </span>

              </label>

            </div>

          </form>

        </div>


        {/* ORDER SUMMARY */}

        <div className="h-fit bg-[#EAE5DC] p-6 md:p-9">

          <div className="mb-8 flex items-center justify-between border-b border-stone-400/50 pb-5">

            <h2 className="font-serif text-2xl">
              {t("checkout.yourSelection")}
            </h2>

            <span className="text-[10px] tracking-widest text-stone-500">
              {cartItems.length} {t("checkout.items")}
            </span>

          </div>


          <div className="flex flex-col gap-7">

            {cartItems.map((item) => {

              const productName = i18n.language.startsWith("ar")
                ? item.name_ar || item.name
                : item.name || item.name_ar;

              return (

                <div
                  key={item.variantId}
                  className="flex gap-4"
                >

                  <img
                    src={item.image_url}
                    alt={productName}
                    className="h-28 w-24 object-cover bg-[#F7F5F0]"
                  />


                  <div className="flex flex-1 flex-col justify-between py-1">

                    <div>

                      <h3 className="font-serif text-base">
                        {productName}
                      </h3>

                      <p className="mt-1 text-xs text-stone-500">
                        {t("checkout.size")}: {item.size}
                      </p>

                      <p className="mt-1 text-xs text-stone-500">
                        {item.price} {t("checkout.currency")}
                      </p>

                    </div>


                    {/* QUANTITY */}

                    <div className="flex items-center gap-4">

                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item.variantId)}
                        aria-label={t("checkout.decreaseQuantity")}
                        className="text-stone-500 transition hover:text-black"
                      >
                        <FaMinus size={9} />
                      </button>

                      <span className="text-xs tabular-nums">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(item.variantId)}
                        aria-label={t("checkout.increaseQuantity")}
                        className="text-stone-500 transition hover:text-black"
                      >
                        <FaPlus size={9} />
                      </button>

                    </div>

                  </div>


                  {/* ITEM TOTAL */}

                  <div className="flex flex-col items-end justify-between">

                    <p className="pt-1 text-xs font-medium">
                      {item.price * item.quantity} {t("checkout.currency")}
                    </p>

                    <button
                      type="button"
                      onClick={() => deleteItemCart(item.variantId)}
                      className="h-6 px-2 text-[10px] bg-black text-white hover:bg-red-600/70"
                    >
                      {t("checkout.delete")}
                    </button>

                  </div>

                </div>

              );

            })}

          </div>


          {/* TOTALS */}

          <div className="mt-10 flex flex-col gap-4 border-t border-stone-400/50 pt-6 text-sm">

            <div className="flex justify-between text-stone-500">

              <span>{t("checkout.subtotal")}</span>

              <span>
                {subtotal} {t("checkout.currency")}
              </span>

            </div>


            <div className="flex justify-between text-stone-500">

              <span>{t("checkout.delivery")}</span>

              <span>
                {shipping} {t("checkout.currency")}
              </span>

            </div>


            <div className="mt-2 flex justify-between border-t border-stone-400/50 pt-5">

              <span className="font-serif text-xl">
                {t("checkout.total")}
              </span>

              <span className="text-lg font-medium">
                {total} {t("checkout.currency")}
              </span>

            </div>


            <div className="flex justify-between text-stone-500">

              <span>{t("checkout.payment")}</span>

              <span>{t("checkout.cashOnDelivery")}</span>

            </div>

          </div>


          {/* PLACE ORDER */}

          <button
            type="submit"
            form="checkoute-form"
            disabled={isSubmitting}
            className="mt-8 w-full bg-[#211F1C] py-5 text-xs tracking-[3px] text-white transition hover:bg-[#A39585] disabled:cursor-not-allowed disabled:opacity-60"
          >

            {isSubmitting
              ? t("checkout.processing")
              : t("checkout.placeOrder")
            }

          </button>


          <p className="mt-4 text-center text-[10px] tracking-wider text-stone-500">
            {t("checkout.thankYou")}
          </p>

        </div>

      </div>

    </div>

  );

}
