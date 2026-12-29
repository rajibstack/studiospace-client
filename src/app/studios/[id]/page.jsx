"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  MapPin,
  DollarSign,
  Users,
  Star,
  ShieldCheck,
  CheckCircle2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function StudioDetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
      <div className="mb-6 space-y-3">
        <div className="w-24 h-6 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
        <div className="w-3/4 sm:w-1/2 h-10 bg-neutral-200 dark:bg-neutral-800 rounded-xl" />
        <div className="w-48 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="md:col-span-2 h-[350px] sm:h-[450px] bg-neutral-200 dark:bg-neutral-800 rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-1 gap-4 h-[350px] sm:h-[450px]">
          <div className="h-full bg-neutral-200 dark:bg-neutral-800 rounded-2xl" />
          <div className="h-full bg-neutral-200 dark:bg-neutral-800 rounded-2xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
            <div className="w-40 h-6 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            <div className="space-y-2">
              <div className="w-full h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
              <div className="w-full h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
              <div className="w-2/3 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            </div>
          </div>
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
            <div className="w-48 h-6 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="h-20 bg-neutral-100 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800" />
              <div className="h-20 bg-neutral-100 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800" />
              <div className="h-20 bg-neutral-100 dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800" />
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div className="w-28 h-8 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
              <div className="w-16 h-6 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
            </div>
            <div className="space-y-3">
              <div className="w-full h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
              <div className="w-full h-4 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            </div>
            <div className="w-full h-12 bg-neutral-200 dark:bg-neutral-800 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StudioDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [studio, setStudio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingHours, setBookingHours] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`${API_URL}/api/studios/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setStudio(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch studio details:", err);
        setLoading(false);
      });
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingDate) {
      toast.error("Please select a date for booking!");
      return;
    }

    if (!user) {
      toast.error("Please login first to book a studio!");
      router.push("/login");
      return;
    }

    const pricePerHour = Number(studio.price || studio.pricePerHour || 0);
    const securityDep = Number(studio.securityDeposit || 50);
    const totalAmount = pricePerHour * Number(bookingHours) + securityDep;

    const bookingData = {
      studioId: studio._id || id,
      studioTitle: studio.title || studio.name,
      studioImage: studio.image,
      location: studio.location,
      date: bookingDate,
      hours: Number(bookingHours),
      totalPrice: totalAmount,
      userEmail: user.email,
      userName: user.name || user.displayName || "User",
      status: "Pending",
    };

    const token =
      typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(bookingData),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Studio booked successfully!");
        setIsModalOpen(false);
        router.push("/my-bookings");
      } else {
        toast.error(data.error || data.message || "Failed to book studio");
      }
    } catch (err) {
      console.error("Booking error:", err);
      toast.error("Something went wrong while booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <StudioDetailsSkeleton />;
  }

  if (!studio) {
    return (
      <div className="text-center py-20 text-neutral-600 dark:text-neutral-400">
        Studio not found.
      </div>
    );
  }

  const hostPhoto =
    studio.ownerImage ||
    studio.userPhoto ||
    studio.photo ||
    studio.photoURL ||
    studio.user?.photoURL;
  const hostName =
    studio.ownerName || studio.hostName || studio.name || "Studio Owner";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-neutral-900 dark:text-white transition-colors">
      <div className="mb-6">
        <span className="text-xs font-semibold text-amber-600 dark:text-amber-500 uppercase px-3 py-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-full">
          {studio.category || "Studio"}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold mt-3 mb-2 text-amber-600 dark:text-amber-500">
          {studio.title || studio.name}
        </h1>
        <p className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 text-sm">
          <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-500" /> {studio.location}
          <span className="mx-2">•</span>
          <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
            <Star className="w-4 h-4 fill-amber-500 dark:fill-amber-400" /> {studio.rating || "4.9"}{" "}
            (24 reviews)
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="md:col-span-2 h-[350px] sm:h-[450px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
          <img
            src={
              studio.image ||
              "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80"
            }
            alt={studio.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-4 h-[350px] sm:h-[450px]">
          <div className="h-full rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
            <img
              src={
                studio.image2 ||
                studio.image ||
                "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?w=800&auto=format&fit=crop&q=80"
              }
              alt="Studio detail 1"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="h-full rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
            <img
              src={
                studio.image3 ||
                studio.image ||
                "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80"
              }
              alt="Studio detail 2"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors">
            <h2 className="text-xl font-bold mb-4 text-neutral-900 dark:text-white">
              About This Space
            </h2>
            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed text-sm sm:text-base">
              {studio.overview || studio.description || "No overview provided."}
            </p>
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors">
            <h2 className="text-xl font-bold mb-4 text-neutral-900 dark:text-white">
              Studio Specifications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <span className="text-neutral-500 dark:text-neutral-400 block text-xs mb-1">
                  Max Capacity
                </span>
                <span className="font-semibold flex items-center gap-1.5 text-neutral-900 dark:text-white">
                  <Users className="w-4 h-4 text-amber-600 dark:text-amber-500" />{" "}
                  {studio.maxCapacity || "10"} Persons
                </span>
              </div>
              <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <span className="text-neutral-500 dark:text-neutral-400 block text-xs mb-1">
                  Security Deposit
                </span>
                <span className="font-semibold flex items-center gap-1.5 text-neutral-900 dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-500" /> $
                  {studio.securityDeposit || "50"}
                </span>
              </div>
              <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <span className="text-neutral-500 dark:text-neutral-400 block text-xs mb-1">
                  Hourly Rate
                </span>
                <span className="font-semibold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <DollarSign className="w-4 h-4" /> $
                  {studio.price || studio.pricePerHour} / hr
                </span>
              </div>
            </div>
          </div>

          {studio.amenities && studio.amenities.length > 0 && (
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors">
              <h2 className="text-xl font-bold mb-4 text-neutral-900 dark:text-white">
                Amenities &amp; Equipment
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {studio.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-500 flex-shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex items-center gap-4 shadow-sm dark:shadow-none transition-colors">
            <div className="w-14 h-14 rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-amber-600 dark:text-amber-500 font-bold text-xl border border-neutral-200 dark:border-neutral-700 flex-shrink-0">
              {hostPhoto ? (
                <img
                  src={hostPhoto}
                  alt={hostName}
                  className="w-full h-full object-cover"
                />
              ) : (
                hostName?.[0] || <User className="w-6 h-6" />
              )}
            </div>
            <div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Hosted by
              </span>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                {hostName}
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                Verified Host
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sticky top-6 shadow-xl dark:shadow-2xl transition-colors">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  ${studio.price || studio.pricePerHour}
                </span>
                <span className="text-neutral-600 dark:text-neutral-400 text-sm">
                  {" "}
                  / hour
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 bg-neutral-100 dark:bg-neutral-950 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">
                <Star className="w-3 h-3 fill-amber-500 dark:fill-amber-400" />{" "}
                {studio.rating || "4.9"}
              </div>
            </div>

            <div className="space-y-4 mb-6 text-sm text-neutral-700 dark:text-neutral-300">
              <div className="flex justify-between py-2 border-b border-neutral-200 dark:border-neutral-800">
                <span>Security Deposit</span>
                <span className="font-semibold">
                  ${studio.securityDeposit || "50"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-neutral-200 dark:border-neutral-800">
                <span>Max Capacity</span>
                <span className="font-semibold">
                  {studio.maxCapacity || "10"} Guests
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded-xl transition-colors cursor-pointer text-center block"
            >
              Book This Studio
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 dark:bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl transition-colors">
            <h3 className="text-xl font-bold mb-4 text-neutral-900 dark:text-white">
              Book {studio.title || studio.name}
            </h3>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-600 dark:text-neutral-400 mb-1">
                  Select Date
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  onClick={(e) => {
                    if (e.target.showPicker) {
                      e.target.showPicker();
                    }
                  }}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-600 dark:text-neutral-400 mb-1">
                  Hours Needed
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={bookingHours}
                  onChange={(e) => setBookingHours(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="bg-neutral-50 dark:bg-neutral-950 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    Rate ({bookingHours} hrs)
                  </span>
                  <span className="text-neutral-900 dark:text-white">
                    ${(studio.price || studio.pricePerHour) * bookingHours}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    Security Deposit
                  </span>
                  <span className="text-neutral-900 dark:text-white">
                    ${studio.securityDeposit || 50}
                  </span>
                </div>
                <div className="border-t border-neutral-200 dark:border-neutral-800 pt-2 flex justify-between font-bold text-amber-600 dark:text-amber-400">
                  <span>Total Amount</span>
                  <span>
                    $
                    {(studio.price || studio.pricePerHour) * bookingHours +
                      Number(studio.securityDeposit || 50)}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting && (
                    <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                  )}
                  {submitting ? "Booking..." : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudioDetailsPage() {
  return (
    <Suspense fallback={<StudioDetailsSkeleton />}>
      <StudioDetailContent />
    </Suspense>
  );
}