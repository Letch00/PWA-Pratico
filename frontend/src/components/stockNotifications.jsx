import { useEffect } from "react";
import { toast } from "react-toastify";
import { socketAddListener, socketRemoveListener } from "../socket/socket";

export default function StockNotifications() {
  useEffect(() => {
    const onRestock = (data) =>
      toast.info(data.message, { position: "bottom-right", toastId: data.productId });

    socketAddListener("product_restocked", onRestock);
    return () => socketRemoveListener("product_restocked", onRestock);
  }, []);

  return null;
}