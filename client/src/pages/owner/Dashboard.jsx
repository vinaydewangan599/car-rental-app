import React, { useEffect, useState } from "react";
import { assets } from "../../assets/assets";
import Title from "../../components/owner/Title";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

const Dashboard = () => {
  const { axios, currency } = useAppContext();
  const [isLoading, setIsLoading] = useState(true);

  const [data, setData] = useState({
    totalCars: 0,
    availableCars: 0,
    unavailableCars: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    recentBookings: [],
    monthlyRevenue: 0,
    totalRevenue: 0,
  });

  const dashboardCards = [
    { title: "Total Cars", value: data.totalCars, icon: assets.carIconColored },
    { title: "Total Bookings", value: data.totalBookings, icon: assets.listIconColored },
    { title: "Pending", value: data.pendingBookings, icon: assets.cautionIconColored },
    { title: "Confirmed", value: data.confirmedBookings, icon: assets.listIconColored },
  ];

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get("/api/owners/dashboard");

      if (res.data.success) {
        setData(res.data.dashboardData);
      } else {
        toast.error(res.data.message || "Failed to load dashboard");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Server error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const statusColor = (status) => {
    if (status === "confirmed") return "text-green-600";
    if (status === "pending") return "text-yellow-600";
    if (status === "cancelled") return "text-red-600";
    return "text-gray-500";
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-10 md:px-10 flex-1">
      <Title
        title="Owner Dashboard"
        subTitle="Monitor your cars, bookings, and earnings"
      />

      {/* DASHBOARD CARDS */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 my-8 max-w-3xl">
        {dashboardCards.map((card, i) => (
          <div
            key={i}
            className="flex justify-between items-center p-4 border rounded-md"
          >
            <div>
              <p className="text-xs text-gray-500">{card.title}</p>
              <p className="text-lg font-semibold">{card.value}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <img src={card.icon} alt="" className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-6">
        {/* RECENT BOOKINGS */}
        <div className="p-4 md:p-6 border rounded-md w-full max-w-lg">
          <h2 className="text-lg font-medium">Recent Bookings</h2>
          <p className="text-gray-500 text-sm mb-4">
            Latest customer bookings
          </p>

          {data.recentBookings.length === 0 && (
            <p className="text-gray-400">No bookings yet</p>
          )}

          {data.recentBookings.map((b, i) => (
            <div
              key={i}
              className="flex justify-between items-center mt-4 border-t pt-3"
            >
              <div>
                <p className="font-medium">
                  {b.car?.brand} {b.car?.model}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDate(b.createdAt)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm">
                  {currency}
                  {b.price}
                </p>
                <p className={`text-xs capitalize ${statusColor(b.status)}`}>
                  {b.status}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* REVENUE */}
        <div className="flex flex-col gap-6">
          <div className="p-4 md:p-6 border rounded-md w-64">
            <h2 className="text-lg font-medium">Monthly Revenue</h2>
            <p className="text-gray-500 text-sm">
              Current month earnings
            </p>
            <p className="text-3xl mt-4 font-semibold text-primary">
              {currency}
              {data.monthlyRevenue}
            </p>
          </div>

          <div className="p-4 md:p-6 border rounded-md w-64">
            <h2 className="text-lg font-medium">Total Revenue</h2>
            <p className="text-gray-500 text-sm">All-time earnings</p>
            <p className="text-3xl mt-4 font-semibold text-green-600">
              {currency}
              {data.totalRevenue}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
