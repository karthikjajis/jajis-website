import React, { useEffect, useMemo, useState } from "react";
import {
  Trash2,
  ShoppingCart,
  MapPin,
  Plus,
  Pencil,
  CreditCard,
  Home,
} from "lucide-react";
import { API } from "../config/api";
import { Link, useNavigate } from "react-router-dom";
import { SkeletonCartItem } from "../components/SkeletonLoader";
import Combobox from "../components/Combobox";
import { INDIA_DISTRICTS, INDIA_STATES } from "../data/india-districts";
import GuestCheckoutForm, { guestDetailsError, loadGuestDetails, saveGuestDetails } from "../components/GuestCheckoutForm";
import {
  clearGuestCart, getGuestCart, guestToken, mergeGuestCartIntoAccount, removeFromGuestCart, setGuestQty,
} from "../utils/guestCart";
import { shippingFor } from "../utils/shipping";
import { productPath } from "../utils/productPath";

const ALL_DISTRICTS = [...new Set(Object.values(INDIA_DISTRICTS).flat())].sort((a, b) => a.localeCompare(b));
const districtsFor = (state) => {
  const key = INDIA_STATES.find((s) => s.toLowerCase() === String(state || "").trim().toLowerCase());
  return key ? INDIA_DISTRICTS[key] : ALL_DISTRICTS;
};
const PHONE_RE = /^[6-9]\d{9}$/;

const emptyAddress = {
  label: "Home",
  line1: "",
  line2: "",
  city: "",
  state: "Kerala",
  postal_code: "",
  country: "India",
  phone: "",
  is_default: false,
};

export default function CartPage() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedShippingId, setSelectedShippingId] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deletingAddress, setDeletingAddress] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState(null);

  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [guestForm, setGuestForm] = useState(loadGuestDetails);
  const [shipRules, setShipRules] = useState(null);
  useEffect(() => {
    API.get("/shipping/rates/").then((r) => setShipRules(r.data)).catch(() => {});
  }, []);

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const token = useMemo(() => localStorage.getItem("token"), []);

  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 2000);
  };

  const fetchCart = async () => {
    setLoadingCart(true);
    try {
      if (!token) {
        // Not signed in: the cart lives in this browser; fetch fresh prices and stock.
        const local = getGuestCart();
        if (!local.length) { setCartItems([]); return; }
        const { data } = await API.post("/variants/lookup/", { ids: local.map((i) => i.variant_id) });
        const byId = new Map((data || []).map((v) => [v.id, v]));
        setCartItems(local.filter((i) => byId.has(i.variant_id))
          .map((i) => ({ id: i.variant_id, quantity: i.quantity, variant: byId.get(i.variant_id) })));
        return;
      }
      await mergeGuestCartIntoAccount();
      const response = await API.get("/cart/");
      setCartItems(response.data.items || []);
      window.dispatchEvent(new Event("cart-change"));
    } catch (error) {
      console.error("Error fetching cart:", error);
      showMessage("Could not load your cart", "error");
    } finally {
      setLoadingCart(false);
    }
  };

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const res = await API.get("/addresses/");
      const list = res.data || [];
      setAddresses(list);

      const defaultAddress =
        list.find((addr) => addr.is_default) || list[0] || null;
      const chosenShipping = selectedShippingId || defaultAddress?.id || null;
      setSelectedShippingId(chosenShipping);
    } catch (err) {
      console.error("Address fetch failed", err);
      showMessage("Could not load addresses", "error");
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    fetchCart();
    if (token) {
      fetchAddresses();
    }
  }, [token]);

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    // Find the item to check stock
    const item = cartItems.find((i) => i.id === itemId);
    if (item && newQuantity > item.quantity) {
      // User is trying to increase quantity, check stock
      if (item.variant.stock < 1) {
        showMessage("No quantity available", "warning");
        return;
      }
      if (newQuantity > item.variant.stock) {
        showMessage(
          `Only ${item.variant.stock} item(s) available in stock`,
          "warning",
        );
        return;
      }
    }

    if (!token) {
      setGuestQty(itemId, newQuantity);
      fetchCart();
      return;
    }

    try {
      await API.post("/cart/update/", {
        item_id: itemId,
        quantity: newQuantity,
      });
      showMessage("Quantity updated");
      fetchCart();
    } catch (error) {
      console.error(error);
      showMessage("Failed to update quantity", "error");
    }
  };

  const removeItem = async (itemId) => {
    if (!token) {
      removeFromGuestCart(itemId);
      showMessage("Item removed");
      fetchCart();
      return;
    }
    try {
      await API.post("/cart/remove/", { item_id: itemId });
      showMessage("Item removed");
      fetchCart();
    } catch (error) {
      console.error(error);
      showMessage("Failed to remove item", "error");
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!PHONE_RE.test(addressForm.phone || "")) {
      showMessage("Enter a valid 10-digit mobile number", "error");
      return;
    }
    if (!addressForm.state.trim()) {
      showMessage("Select your state", "error");
      return;
    }
    setSavingAddress(true);
    try {
      // Prepare data - only required fields
      const submitData = {
        label: addressForm.label || null,
        line1: addressForm.line1.trim(),
        line2: addressForm.line2 || null,
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        postal_code: addressForm.postal_code.trim(),
        country: addressForm.country || "India",
        phone: addressForm.phone,
        is_default: addressForm.is_default,
      };

      if (editingAddressId) {
        await API.put(`/addresses/${editingAddressId}/`, submitData);
        showMessage("Address updated");
      } else {
        await API.post("/addresses/", submitData);
        showMessage("Address added");
      }
      setAddressForm(emptyAddress);
      setEditingAddressId(null);
      setShowAddressForm(false);
      fetchAddresses();
    } catch (err) {
      console.error("Save address failed", err);
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        Object.values(err.response?.data || {})
          .flat()
          .join(", ") ||
        "Failed to save address";
      showMessage(errorMsg, "error");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleAddressDelete = async (id) => {
    setDeletingAddress(id);
    try {
      await API.delete(`/addresses/${id}/`);
      showMessage("Address removed");
      fetchAddresses();
    } catch (err) {
      console.error("Delete address failed", err);
      showMessage("Could not delete address", "error");
    } finally {
      setDeletingAddress(null);
    }
  };

  const handleEditAddress = (addr) => {
    setAddressForm({
      label: addr.label || "",
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      state: addr.state || "",
      postal_code: addr.postal_code,
      country: addr.country,
      phone: addr.phone || "",
      is_default: addr.is_default,
    });
    setEditingAddressId(addr.id);
    setShowAddressForm(true);
  };

  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => reject();
      document.body.appendChild(script);
    });

  const startCheckout = async () => {
    const guest = !token;

    // Check if all items have stock available
    const outOfStockItems = cartItems.filter((item) => item.variant.stock < 1);
    if (outOfStockItems.length > 0) {
      showMessage(
        `${outOfStockItems.length} item(s) in your cart are out of stock`,
        "error",
      );
      return;
    }

    if (guest) {
      const problem = guestDetailsError(guestForm);
      if (problem) {
        showMessage(problem, "warning");
        document.getElementById("checkout-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      saveGuestDetails(guestForm);
    } else {
      if (!selectedShippingId) {
        showMessage("Select a shipping address", "warning");
        return;
      }
      const shipTo = addresses.find((a) => a.id === selectedShippingId);
      if (!PHONE_RE.test(String(shipTo?.phone || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))) {
        showMessage("Please add your mobile number to the delivery address", "warning");
        if (shipTo) handleEditAddress(shipTo);
        return;
      }
    }

    // Load the thank-you page now so it opens instantly after payment.
    import("./OrderSuccess").catch(() => {});

    setProcessingPayment(true);
    try {
      await loadRazorpay();

      let data;
      if (guest) {
        ({ data } = await API.post("/guest/checkout/", { ...guestForm, items: getGuestCart() }));
        guestToken.set(data.guest_token);
      } else {
        ({ data } = await API.post("/payment/create/", {
          shipping_address_id: selectedShippingId,
          billing_address_id: null,
        }));
      }

      const options = {
        key: data.key,
        amount: Math.round(Number(data.amount) * 100),
        currency: data.currency || "INR",
        name: "Jajis",
        description: "Secure checkout",
        order_id: data.order_id,
        handler: async (response) => {
          setConfirming(true);
          let verified = false;
          let lastError = null;
          let orderId = null;

          // Attempt verification up to 3 times to handle network blips
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              const res = await API.post("/payment/verify/", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              orderId = res?.data?.order_id ?? null;
              verified = true;
              break;
            } catch (err) {
              lastError = err;
              console.warn(`Payment verification attempt ${attempt} failed:`, err);
              if (attempt < 3) {
                await new Promise((resolve) => setTimeout(resolve, 800));
              }
            }
          }

          if (guest) clearGuestCart();
          if (verified) {
            fetchCart();
            navigate(orderId ? `/order-success/${orderId}` : "/myorders", { replace: true });
          } else {
            console.error("Verification failed after retries:", lastError);
            showMessage("Payment completed! Processing order...", "success");
            fetchCart();
            setTimeout(() => {
              navigate("/myorders");
            }, 1500);
          }
          setProcessingPayment(false);
          setConfirming(false);
        },
        prefill: guest
          ? { name: guestForm.name, email: guestForm.email, contact: guestForm.phone }
          : {
              name:
                addresses.find((a) => a.id === selectedShippingId)?.label ||
                "Customer",
              contact:
                addresses.find((a) => a.id === selectedShippingId)?.phone || "",
            },
        theme: { color: "#000000" },
        modal: {
          ondismiss: () => setProcessingPayment(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        showMessage(resp.error?.description || "Payment failed", "error");
        setProcessingPayment(false);
      });
      rzp.open();
    } catch (err) {
      console.error("Checkout error", err);
      const d = err.response?.data || {};
      const first = d.error || d.detail || Object.values(d).flat().find((v) => typeof v === "string");
      showMessage(first || "Unable to start payment", "error");
      setProcessingPayment(false);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0,
  );
  const originalSubtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.mrp) * item.quantity,
    0,
  );
  const totalDiscount = originalSubtotal - subtotal;

  // Shipping depends on where the order goes: the selected saved address, or the express-checkout form.
  const shipTo = token
    ? addresses.find((a) => a.id === selectedShippingId)
    : guestForm.state && guestForm.city ? { state: guestForm.state, city: guestForm.city } : null;
  const shipping = shipTo ? shippingFor(shipRules, shipTo.state, shipTo.city, subtotal) : null;
  const freeAbove = shipRules ? Number(shipRules.free_above) : null;
  const toFree = freeAbove != null && subtotal < freeAbove ? freeAbove - subtotal : 0;
  const grandTotal = subtotal + (shipping || 0);

  return (
    <div className="bg-white min-h-screen relative pb-16">
      {confirming && (
        <div className="fixed inset-0 z-[100] bg-white/95 flex flex-col items-center justify-center gap-5 text-center px-6" role="status" aria-live="polite">
          <div className="w-12 h-12 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
          <p className="text-xl tracking-[0.12em] uppercase">Confirming your payment</p>
          <p className="text-gray-600 text-sm">Please don't close or refresh this page.</p>
        </div>
      )}
      {message && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded shadow-lg z-50 text-white ${
            message.type === "success"
              ? "bg-green-500"
              : message.type === "error"
                ? "bg-red-500"
                : "bg-yellow-500"
          }`}
        >
          {message.text}
        </div>
      )}

      <header className="mt-30 mb-6 text-center">
        <h1 className="text-3xl font-bold">Your Cart</h1>
        <p className="text-gray-500 text-sm">
          Review items and complete checkout
        </p>
      </header>

      <div className="container mx-auto px-4 lg:px-12 py-8">
        {cartItems.length > 0 || loadingCart ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT SIDE - ITEMS */}
            <div className="lg:col-span-2">
              <div className="border rounded-xl shadow-sm">
                {loadingCart ? (
                  <>
                    {[...Array(3)].map((_, i) => (
                      <div key={`skeleton-${i}`} className="border-b">
                        <SkeletonCartItem />
                      </div>
                    ))}
                  </>
                ) : (
                  cartItems.map((item) => {
                    const { variant: v, quantity: qty, id: itemId } = item;
                    const { product: p } = v;

                    const imageUrl = p.image1?.startsWith("http")
                      ? p.image1
                      : `${BASE_URL}${p.image1}`;

                    const discountPercent = Math.round(
                      ((v.mrp - v.price) / v.mrp) * 100,
                    );

                    return (
                      <div
                        key={itemId}
                        className={`flex flex-col sm:flex-row items-center gap-6 p-5 border-b hover:bg-gray-50 ${
                          v.stock < 1 ? "opacity-50 bg-gray-100" : ""
                        }`}
                      >
                        <div
                          className={`w-24 h-24 flex-shrink-0 ${
                            v.stock < 1
                              ? "cursor-not-allowed"
                              : "cursor-pointer"
                          }`}
                          onClick={() => {
                            if (v.stock > 0) {
                              navigate(productPath(v.product));
                            }
                          }}
                        >
                          <img
                            src={imageUrl}
                            className={`w-full h-full object-cover rounded ${
                              v.stock < 1 ? "grayscale" : "hover:shadow-lg"
                            }`}
                            alt={p.title}
                            onError={(e) => {
                              e.target.src =
                                "https://via.placeholder.com/150?text=No+Image";
                            }}
                          />
                        </div>

                        <div className="flex-1 w-full">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-lg font-semibold">
                                {p.title}
                              </h3>
                              <p className="text-sm text-gray-500">{p.brand}</p>
                              <p className="text-sm text-gray-600 mt-1">
                                Variant: <b>{v.quantity_label}</b>
                              </p>
                            </div>

                            <button
                              onClick={() => removeItem(itemId)}
                              className="p-2 hover:bg-red-100 rounded-full"
                            >
                              <Trash2 size={20} className="text-red-600" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <b className="text-lg">₹{v.price}</b>
                            <span className="line-through text-gray-400">
                              ₹{v.mrp}
                            </span>
                            <span className="text-green-600 text-xs">
                              {discountPercent}% off
                            </span>
                          </div>

                          <p className="text-sm text-gray-600 mt-1">
                            Subtotal: ₹{(v.price * qty).toFixed(2)}
                          </p>

                          <div className="flex gap-4 mt-3">
                            <button
                              onClick={() => updateQuantity(itemId, qty - 1)}
                              className={`px-3 py-1 border rounded ${
                                v.stock < 1
                                  ? "cursor-not-allowed opacity-50"
                                  : "hover:bg-gray-200"
                              }`}
                              disabled={v.stock < 1}
                            >
                              −
                            </button>
                            <span className="font-semibold">{qty}</span>
                            <button
                              onClick={() => updateQuantity(itemId, qty + 1)}
                              className={`px-3 py-1 border rounded ${
                                v.stock < 1
                                  ? "cursor-not-allowed opacity-50"
                                  : "hover:bg-gray-200"
                              }`}
                              disabled={v.stock < 1}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* RIGHT SIDE - ADDRESS + SUMMARY */}
            <div className="space-y-6">
              <div id="checkout-details" className="border rounded-xl shadow-sm p-6 scroll-mt-28">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin size={18} />
                    <h2 className="text-lg font-semibold">{token ? "Delivery Address" : "Express checkout"}</h2>
                  </div>
                  {token && <button
                    className="flex items-center gap-1 text-sm bg-black text-white px-3 py-1.5 rounded"
                    onClick={() => {
                      setAddressForm(emptyAddress);
                      setEditingAddressId(null);
                      setShowAddressForm((prev) => !prev);
                    }}
                  >
                    <Plus size={14} />
                    {showAddressForm ? "Close" : "Add"}
                  </button>}
                </div>

                {token ? (
                  <>
                    {loadingAddresses ? (
                      <p className="text-sm text-gray-500">
                        Loading addresses...
                      </p>
                    ) : addresses.length === 0 ? (
                      <p className="text-sm text-gray-600">
                        Add an address to continue.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {addresses.map((addr) => (
                          <label
                            key={addr.id}
                            className={`flex items-start gap-3 border rounded-lg p-3 cursor-pointer hover:border-black ${
                              selectedShippingId === addr.id
                                ? "border-black bg-gray-50"
                                : "border-gray-200"
                            }`}
                          >
                            <input
                              type="radio"
                              name="shipping"
                              checked={selectedShippingId === addr.id}
                              onChange={() => {
                                setSelectedShippingId(addr.id);
                              }}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <p className="font-semibold flex items-center gap-2">
                                {addr.label || "Address"}{" "}
                                {addr.is_default && (
                                  <span className="text-xs bg-black text-white px-2 py-0.5 rounded">
                                    Default
                                  </span>
                                )}
                              </p>
                              <p className="text-sm text-gray-600">
                                {addr.line1}
                                {addr.line2 ? `, ${addr.line2}` : ""}
                              </p>
                              <p className="text-sm text-gray-600">
                                {addr.city}, {addr.state} - {addr.postal_code}
                              </p>
                              <p className="text-xs text-gray-500">
                                {addr.country}{" "}
                                {addr.phone ? `| ${addr.phone}` : ""}
                              </p>
                            </div>
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditAddress(addr);
                                }}
                                className="text-sm px-2 py-1 border rounded flex items-center gap-1"
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddressDelete(addr.id);
                                }}
                                disabled={deletingAddress === addr.id}
                                className="text-sm px-2 py-1 border rounded text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                {deletingAddress === addr.id
                                  ? "Deleting"
                                  : "Delete"}
                              </button>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-sm text-gray-600 mb-4">
                      No account needed. Enter your details and pay securely.{" "}
                      <Link className="underline text-black" to="/login" state={{ from: "/cart" }}>
                        Have an account? Log in
                      </Link>
                    </p>
                    <GuestCheckoutForm value={guestForm} onChange={setGuestForm} />
                  </>
                )}

                {token && showAddressForm && (
                  <form
                    onSubmit={handleAddressSubmit}
                    className="mt-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Label (Home/Office)"
                        className="border rounded px-3 py-2"
                        value={addressForm.label}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            label: e.target.value,
                          })
                        }
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="Mobile number *"
                        className="border rounded px-3 py-2"
                        value={addressForm.phone}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
                          setAddressForm({ ...addressForm, phone: value.slice(0, 10) });
                        }}
                        pattern="[6-9][0-9]{9}"
                        title="10-digit mobile number"
                        required
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="House / building, street *"
                      className="w-full border rounded px-3 py-2"
                      value={addressForm.line1}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          line1: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="text"
                      placeholder="Area / landmark (optional)"
                      className="w-full border rounded px-3 py-2"
                      value={addressForm.line2}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          line2: e.target.value,
                        })
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Combobox
                        placeholder="State *"
                        options={INDIA_STATES}
                        value={addressForm.state}
                        onChange={(v) =>
                          setAddressForm((f) => {
                            const same = f.state.trim().toLowerCase() === v.trim().toLowerCase();
                            return { ...f, state: v, city: same ? f.city : "" };
                          })
                        }
                        required
                      />
                      <Combobox
                        placeholder="District *"
                        options={districtsFor(addressForm.state)}
                        value={addressForm.city}
                        onChange={(v) => setAddressForm((f) => ({ ...f, city: v }))}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="PIN code *"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        title="6-digit PIN code"
                        className="border rounded px-3 py-2"
                        value={addressForm.postal_code}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          setAddressForm({
                            ...addressForm,
                            postal_code: value,
                          });
                        }}
                        maxLength={6}
                        required
                      />

                      <input
                        type="text"
                        placeholder="Country"
                        className="border rounded px-3 py-2"
                        value={addressForm.country}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            country: e.target.value,
                          })
                        }
                      />
                      <label className="col-span-2 flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={addressForm.is_default}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              is_default: e.target.checked,
                            })
                          }
                        />
                        Set as default
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-black text-white py-2 rounded flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-60"
                      disabled={savingAddress}
                    >
                      {editingAddressId ? "Update Address" : "Save Address"}
                    </button>
                  </form>
                )}
              </div>

              <div className="border rounded-xl shadow-sm p-6 h-fit sticky top-28">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <CreditCard size={18} />
                  Order Summary
                </h2>

                {loadingCart ? (
                  <div className="space-y-3 text-sm animate-pulse">
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </div>
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                      <div className="h-4 bg-gray-200 rounded w-14"></div>
                    </div>
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                      <div className="h-4 bg-gray-200 rounded w-18"></div>
                    </div>
                    <hr className="mt-2" />
                    <div className="flex justify-between">
                      <div className="h-5 bg-gray-200 rounded w-12"></div>
                      <div className="h-5 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="mt-6 h-12 bg-gray-200 rounded-lg"></div>
                  </div>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Original Subtotal</span>
                      <span>₹{originalSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Discount</span>
                      <span>-₹{totalDiscount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>
                        {shipping === null
                          ? freeAbove != null && toFree === 0 ? <b className="text-green-600">FREE</b> : "Select district"
                          : shipping === 0 ? <b className="text-green-600">FREE</b> : `₹${shipping.toFixed(2)}`}
                      </span>
                    </div>
                    {toFree > 0 && (
                      <p className="text-xs bg-gray-50 border border-gray-200 px-3 py-2">
                        Add <b>₹{toFree.toFixed(2)}</b> more for <b>FREE shipping</b> (orders of ₹{freeAbove} and above).
                      </p>
                    )}
                    <hr className="mt-2" />
                    <div className="flex justify-between font-bold text-black">
                      <span>Total</span>
                      <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {!loadingCart && (
                  <button
                    className="mt-6 w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2 disabled:opacity-60"
                    onClick={startCheckout}
                    disabled={processingPayment || subtotal <= 0}
                  >
                    {token ? "Proceed to Checkout" : `Pay ₹${grandTotal.toFixed(2)} securely`}
                  </button>
                )}
                {!token && !loadingCart && (
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Secure payment by Razorpay · UPI, cards, net banking
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center min-h-[60vh]">
            <Link to="/products">
              <div className="p-8 border rounded-xl text-center hover:shadow-lg">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Your cart is empty</p>
                <p className="text-gray-400 text-sm">
                  Click to browse products
                </p>
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
