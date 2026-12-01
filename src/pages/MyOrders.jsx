
import { useState } from "react";
import {
  LoaderCircle,
 
  Search,
  Hash,
  Phone,
  X,
  MapPin,
} from "lucide-react";

import { supabase } from "../supabase";

export default function MyOrders() {
  const [orderId, setOrderId] = useState(
    localStorage.getItem("guestOrderId") || ""
  );

  const [phone, setPhone] = useState("");
  const [guestOrder, setGuestOrder] = useState(null);
  const [error, setError] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Track guest order
  const trackOrder = async (e) => {
    e.preventDefault();

    setError("");
    setGuestOrder(null);

    if (!orderId.trim() || !phone.trim()) {
      setError("Please enter your Order ID and phone number.");
      return;
    }

    try {
      setOrdersLoading(true);

      const { data, error } = await supabase.rpc("get_order", {
        p_order_id: orderId.trim(),
        p_phone: phone.trim(),
      });

      if (error) throw error;

      if (!data) {
        throw new Error("Order not found. Please check your details.");
      }

      setGuestOrder(data);
      localStorage.setItem("guestOrderId", orderId.trim());
    } catch (err) {
      console.error("Track order error:", err.message);
      setError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Clear tracking
  const clearTracking = () => {
    setGuestOrder(null);
    setError("");
    setOrderId("");
    setPhone("");
    localStorage.removeItem("guestOrderId");
  };

  // Status style
  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      confirmed: "bg-blue-100 text-blue-700",
      processing: "bg-purple-100 text-purple-700",
      shipped: "bg-indigo-100 text-indigo-700",
      delivered: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      cancelled: "bg-gray-200 text-gray-700",
    };

    return styles[status?.toLowerCase()] || "bg-gray-100 text-gray-600";
  };

  return (
    <main className="min-h-screen bg-[#F7F5F0] p-6 text-[#292722] mt-20">

      {/* Header */}
      <div className="mx-auto mb-10 max-w-md text-center">
        

        <h1 className="text-3xl font-serif">
          Track Your Order
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#737373]">
          Enter your registered phone number to view the latest shipping updates
        </p>
      </div>

      {/* Tracking Form */}
      <section className="mx-auto max-w-md border border-[#E7E2D9] bg-white p-6">

        <form onSubmit={trackOrder} className="space-y-5">

          {/* Order ID */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Order ID
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-[#E7E2D9] px-4">
              <Hash size={18} className="text-[#A39585]" />

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Enter your order ID"
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Phone Number
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-[#E7E2D9] px-4">
              <Phone size={18} className="text-[#A39585]" />

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Track Button */}
          <button
            type="submit"
            disabled={ordersLoading}
            className="flex w-full items-center justify-center 
            gap-2 rounded-lg bg-[#463529] py-3 text-sm font-medium text-white 
            transition hover:bg-[#454239] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {ordersLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Tracking...
              </>
            ) : (
              <>
                <Search size={18} />
                TRACK ORDER
              </>
            )}
          </button>

        </form>
      </section>

      {/* Guest Order Result */}
      {guestOrder && (
        <section className="mx-auto mt-8 max-w-md rounded-xl border border-[#E7E2D9] bg-white p-6">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-xl">
              Order Details
            </h2>

            <button
              type="button"
              onClick={clearTracking}
              className="text-[#737373] transition hover:text-red-600"
              aria-label="Clear tracking"
            >
              <X size={20} />
            </button>
          </div>

          {/* Order Info */}
          <div className="space-y-4 border-b border-[#E7E2D9] pb-5">

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-[#737373]">Order ID</span>
              <span className="break-all text-right font-medium">
                {guestOrder.id}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-[#737373]">Customer</span>
              <span className="font-medium">
                {guestOrder.full_name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[#737373]">Status</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                  guestOrder.status
                )}`}
              >
                {guestOrder.status}
              </span>
            </div>

            {guestOrder.status === "pending" && (
              <button className="px-4 py-2 border text-white bg-balck hover:bg-black/50">cancel</button>
            )}

            <div className="flex justify-between text-sm">
              <span className="text-[#737373]">Total</span>
              <span className="font-semibold">
                {guestOrder.total} EGP
              </span>
            </div>

          </div>

          {/* Order Items */}
          <div className="mt-5">
            <h3 className="mb-4 font-medium">
              Order Items
            </h3>

            <div className="space-y-4">
              {guestOrder.items?.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <img src={item.image_url} alt={item.name}
                    className="w-16 h-16 opject-cover" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {item.product_name}
                    </p>

                    <p className="mt-1 text-xs text-[#737373]">
                      Size: {item.size} · Qty: {item.quantity}
                    </p>
                  </div>

                  <span className="shrink-0 font-medium">
                    {item.price * item.quantity} EGP
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Address */}
          {guestOrder.address && (
            <div className="mt-6 flex gap-3 border-t border-[#E7E2D9] pt-5 text-sm">
              <MapPin size={18} className="shrink-0 text-[#A39585]" />

              <div>
                <p className="mb-1 font-medium">Delivery Address</p>
                <p className="text-[#737373]">
                  {guestOrder.governorate}, {guestOrder.city},{" "}
                  {guestOrder.address}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={clearTracking}
            className="mt-6 w-full rounded-lg border border-[#E7E2D9] py-3 text-sm font-medium transition hover:bg-[#F7F5F0]"
          >
            Clear Tracking
          </button>

        </section>
      )}

    </main>
  );
}
