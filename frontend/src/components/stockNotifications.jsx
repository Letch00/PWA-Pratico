import { useEffect } from "react";
import { toast } from "react-toastify";
import { socketAddListener, socketRemoveListener } from "../socket/socket";

export default function StockNotifications() {
  useEffect(() => {
    const onRestock = (data) =>
      toast.info(data.message, {
        position: "bottom-right",
        toastId: data.productId,
      });

    const onOrderStatus = (data) =>
      toast.info(data.message, {
        position: "bottom-right",
        toastId: `${data.orderId}-${data.status}`,
      });

    socketAddListener("product_restocked", onRestock);
    socketAddListener("order_status_changed", onOrderStatus);

    return () => {
      socketRemoveListener("product_restocked", onRestock);
      socketRemoveListener("order_status_changed", onOrderStatus);
    };
  }, []);

  return null;
}