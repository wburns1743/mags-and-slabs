"use client";

import { useMemo, useState } from "react";
import AdminOrderFulfillmentForm from "./AdminOrderFulfillmentForm";
import OrderItemTrackingForm from "./OrderItemTrackingForm";

type AdminOrderItem = {
  id: string;
  productName: string;
  quantity: number;
  priceAtSale: number;
  sellerName: string;
  shipperId: string;
  shipperName: string;
  shippingCarrier: string;
  trackingNumber: string;
};

type AdminOrder = {
  id: string;
  orderNumber: number;
  customerEmail: string;
  status: string;
  subtotal: number;
  shippingTotal: number;
  taxTotal: number;
  total: number;
  stripeSessionId: string;
  shippingCarrier: string;
  trackingNumber: string;
  shippingName: string;
  shippingLine1: string;
  shippingLine2: string;
  shippingCity: string;
  shippingState: string;
  shippingPostal: string;
  shippingCountry: string;
  createdAt: string;
  items: AdminOrderItem[];
};

type AdminOrdersListProps = {
  orders: AdminOrder[];
  viewerRole: string;
  viewerShipperProfileId: string;
};

const ORDERS_PER_PAGE = 10;

function formatOrderNumber(orderNumber: number) {
  return `MS-${String(orderNumber).padStart(6, "0")}`;
}

export default function AdminOrdersList({
  orders,
  viewerRole,
  viewerShipperProfileId,
}: AdminOrdersListProps) {
  const isAdmin = viewerRole === "ADMIN";
  const isScopedViewer = viewerRole === "STAFF" || viewerRole === "SELLER";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [shipmentView, setShipmentView] = useState(isAdmin ? "ALL" : "MY");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const publicOrderNumber = formatOrderNumber(order.orderNumber);

      const hasMyShipment = order.items.some(
        (item) => item.shipperId === viewerShipperProfileId
      );

      const hasAnyItemNeedingTracking = order.items.some(
        (item) => !item.trackingNumber
      );

      const hasMyItemNeedingTracking = order.items.some(
        (item) =>
          item.shipperId === viewerShipperProfileId && !item.trackingNumber
      );

      let matchesShipmentView = true;

      if (shipmentView === "MY") {
        matchesShipmentView = !isScopedViewer || hasMyShipment;
      }

      if (shipmentView === "MY_NEEDS_TRACKING") {
        matchesShipmentView = !isScopedViewer
          ? hasAnyItemNeedingTracking
          : hasMyItemNeedingTracking;
      }

      if (shipmentView === "ALL_NEEDS_TRACKING") {
        matchesShipmentView = hasAnyItemNeedingTracking;
      }

      const searchText = [
        publicOrderNumber,
        order.id,
        order.customerEmail,
        order.status,
        order.stripeSessionId,
        order.shippingCarrier,
        order.trackingNumber,
        order.shippingName,
        order.shippingLine1,
        order.shippingCity,
        order.shippingState,
        order.shippingPostal,
        ...order.items.map((item) => item.productName),
        ...order.items.map((item) => item.sellerName),
        ...order.items.map((item) => item.shipperName),
        ...order.items.map((item) => item.shippingCarrier),
        ...order.items.map((item) => item.trackingNumber),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;

      return matchesShipmentView && matchesSearch && matchesStatus;
    });
  }, [
    orders,
    search,
    statusFilter,
    shipmentView,
    isScopedViewer,
    viewerShipperProfileId,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * ORDERS_PER_PAGE;
  const pageEnd = pageStart + ORDERS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(pageStart, pageEnd);

  function resetToFirstPage() {
    setCurrentPage(1);
  }

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }

  const pendingCount = orders.filter((order) => order.status === "PENDING").length;
  const paidCount = orders.filter((order) => order.status === "PAID").length;
  const shippedCount = orders.filter((order) => order.status === "SHIPPED").length;
  const deliveredCount = orders.filter((order) => order.status === "DELIVERED").length;

  const allItems = orders.flatMap((order) => order.items);

  const scopedItems = isScopedViewer
    ? allItems.filter((item) => item.shipperId === viewerShipperProfileId)
    : allItems;

  const scopedItemsNeedingTracking = scopedItems.reduce((count, item) => {
    return item.trackingNumber ? count : count + item.quantity;
  }, 0);

  const allItemsNeedingTracking = allItems.reduce((count, item) => {
    return item.trackingNumber ? count : count + item.quantity;
  }, 0);

  const scopedTrackedItems = scopedItems.reduce((count, item) => {
    return item.trackingNumber ? count + item.quantity : count;
  }, 0);

  const scopedTotalItems = scopedItems.reduce((count, item) => {
    return count + item.quantity;
  }, 0);

  const ordersWithScopedItemsNeedingTracking = orders.filter((order) =>
    order.items.some(
      (item) =>
        (!isScopedViewer || item.shipperId === viewerShipperProfileId) &&
        !item.trackingNumber
    )
  ).length;

  return (
    <div>
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-yellow-300">{pendingCount}</p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Paid</p>
          <p className="mt-1 text-2xl font-bold text-green-300">{paidCount}</p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Shipped</p>
          <p className="mt-1 text-2xl font-bold text-blue-300">{shippedCount}</p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Delivered</p>
          <p className="mt-1 text-2xl font-bold text-purple-300">{deliveredCount}</p>
        </div>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {isScopedViewer ? "My Items Needing Tracking" : "Items Needing Tracking"}
          </p>
          <p className="mt-1 text-2xl font-bold text-yellow-300">
            {scopedItemsNeedingTracking}
          </p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            All Items Needing Tracking
          </p>
          <p className="mt-1 text-2xl font-bold text-red-300">
            {allItemsNeedingTracking}
          </p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {isScopedViewer ? "My Tracked Items" : "Tracked Items"}
          </p>
          <p className="mt-1 text-2xl font-bold text-green-300">
            {scopedTrackedItems}
          </p>
        </div>

        <div className="rounded border border-slate-800 bg-slate-900 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {isScopedViewer ? "My Shipment Items" : "Total Shipment Items"}
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-300">
            {scopedTotalItems}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Orders needing action: {ordersWithScopedItemsNeedingTracking}
          </p>
        </div>
      </div>

      <div className="mb-6 grid gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4 lg:grid-cols-[220px_1fr_220px]">
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">Order View</span>

          <select
            value={shipmentView}
            onChange={(event) => {
              setShipmentView(event.target.value);
              resetToFirstPage();
            }}
            className="rounded bg-slate-950 p-3 text-white"
          >
            {isScopedViewer && (
              <option value="MY">My Shipments</option>
            )}

            <option value="ALL">All Orders</option>

            {isScopedViewer && (
              <option value="MY_NEEDS_TRACKING">
                My Items Needing Tracking
              </option>
            )}

            <option value="ALL_NEEDS_TRACKING">
              All Items Needing Tracking
            </option>
          </select>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">Search Orders</span>

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              resetToFirstPage();
            }}
            placeholder="Search order number, email, tracking, seller, shipper, product..."
            className="rounded bg-slate-950 p-3 text-white placeholder:text-slate-500"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-300">Status</span>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              resetToFirstPage();
            }}
            className="rounded bg-slate-950 p-3 text-white"
          >
            <option value="ALL">All Orders</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
      </div>

      <p className="mb-4 text-sm text-slate-400">
        Showing {paginatedOrders.length} of {filteredOrders.length} matching orders from {orders.length} total.
      </p>

      {filteredOrders.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-8 text-center">
          <h2 className="mb-2 text-2xl font-bold">No Orders Found</h2>
          <p className="text-slate-400">Try adjusting your search or status filter.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {paginatedOrders.map((order) => {
              const shipperSlipEntries = Array.from(
                new Map(
                  order.items
                    .filter((item) => item.shipperId)
                    .map((item) => [item.shipperId, item.shipperName])
                )
              );

              const visibleShipperSlipEntries = isAdmin
                ? shipperSlipEntries
                : shipperSlipEntries.filter(
                    ([shipperId]) => shipperId === viewerShipperProfileId
                  );

              return (
                <div
                  key={order.id}
                  className="rounded-lg border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="mb-4 flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                      <p className="font-bold">
                        Order: {formatOrderNumber(order.orderNumber)}
                      </p>

                      <p className="text-xs text-slate-600">
                        Internal ID: {order.id}
                      </p>

                      <p className="mt-2 text-sm text-slate-400">
                        Customer: {order.customerEmail}
                      </p>

                      <p className="text-sm text-slate-500">
                        Placed: {new Date(order.createdAt).toLocaleString()}
                      </p>

                      <p className="text-sm text-slate-500">
                        Stripe Session: {order.stripeSessionId || "Not assigned"}
                      </p>

                      {(order.shippingName || order.shippingLine1) && (
                        <div className="mt-4 rounded border border-slate-800 bg-slate-950 p-3 text-sm text-slate-400">
                          <p className="mb-1 font-bold text-white">Shipping Address</p>

                          {order.shippingName && <p>{order.shippingName}</p>}
                          {order.shippingLine1 && <p>{order.shippingLine1}</p>}
                          {order.shippingLine2 && <p>{order.shippingLine2}</p>}

                          {(order.shippingCity || order.shippingState || order.shippingPostal) && (
                            <p>
                              {order.shippingCity}
                              {order.shippingCity && order.shippingState ? ", " : ""}
                              {order.shippingState} {order.shippingPostal}
                            </p>
                          )}

                          {order.shippingCountry && <p>{order.shippingCountry}</p>}
                        </div>
                      )}

                      <div className="mt-4 rounded border border-slate-800 bg-slate-950 p-3">
                        <p className="mb-2 text-sm font-bold text-white">
                          Packing Slips
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() =>
                                window.open(
                                  "/admin/orders/" + order.id + "/packing-slip",
                                  "_blank",
                                  "noopener,noreferrer"
                                )
                              }
                              className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                              Full Order Slip
                            </button>
                          )}

                          {visibleShipperSlipEntries.map(([shipperId, shipperName]) => (
                            <button
                              key={shipperId}
                              type="button"
                              onClick={() =>
                                window.open(
                                  "/admin/orders/" +
                                    order.id +
                                    "/packing-slip?shipper=" +
                                    encodeURIComponent(shipperId),
                                  "_blank",
                                  "noopener,noreferrer"
                                )
                              }
                              className="rounded border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-red-600 hover:text-white"
                            >
                              {shipperName} Slip
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="min-w-56 rounded border border-slate-800 bg-slate-950 p-4">
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-slate-400">Subtotal</span>
                        <span className="text-white">${order.subtotal.toLocaleString()}</span>
                      </div>

                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-slate-400">Shipping</span>
                        <span className="text-white">${order.shippingTotal.toLocaleString()}</span>
                      </div>

                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-slate-400">Tax</span>
                        <span className="text-white">${order.taxTotal.toLocaleString()}</span>
                      </div>

                      <div className="border-t border-slate-800 pt-2">
                        <div className="flex justify-between font-bold">
                          <span>Total</span>
                          <span className="text-green-400">${order.total.toLocaleString()}</span>
                        </div>
                      </div>

                      <p className="mt-3 rounded bg-slate-900 px-3 py-1 text-center text-sm text-red-300">
                        {order.status}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item) => {
                      const canEditItemTracking =
                        isAdmin || item.shipperId === viewerShipperProfileId;

                      return (
                        <div
                          key={item.id}
                          className="rounded bg-slate-950 p-3 text-sm"
                        >
                          <div className="flex justify-between gap-4">
                            <span>
                              {item.productName} x {item.quantity}
                            </span>

                            <span className="text-green-400">
                              ${item.priceAtSale.toLocaleString()}
                            </span>
                          </div>

                          <div className="mt-2 grid gap-1 text-xs text-slate-500 sm:grid-cols-2">
                            <p>
                              Seller: <span className="text-slate-300">{item.sellerName}</span>
                            </p>

                            <p>
                              Shipper: <span className="text-slate-300">{item.shipperName}</span>
                            </p>
                          </div>

                          {(item.shippingCarrier || item.trackingNumber) && (
                            <div className="mt-2 rounded border border-slate-800 bg-slate-900 p-2 text-xs text-slate-400">
                              {item.shippingCarrier && <p>Carrier: {item.shippingCarrier}</p>}
                              {item.trackingNumber && <p>Tracking: {item.trackingNumber}</p>}
                            </div>
                          )}

                          {canEditItemTracking ? (
                            <OrderItemTrackingForm
                              orderItemId={item.id}
                              currentShippingCarrier={item.shippingCarrier}
                              currentTrackingNumber={item.trackingNumber}
                            />
                          ) : (
                            <p className="mt-3 rounded border border-slate-800 bg-slate-900 p-2 text-xs text-slate-500">
                              Tracking is read-only for this shipper.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {isAdmin && (
                    <AdminOrderFulfillmentForm
                      orderId={order.id}
                      currentStatus={order.status}
                      currentShippingCarrier={order.shippingCarrier}
                      currentTrackingNumber={order.trackingNumber}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={goToPreviousPage}
              disabled={safeCurrentPage === 1}
              className="w-full rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              Previous
            </button>

            <span className="text-sm text-slate-400">
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              onClick={goToNextPage}
              disabled={safeCurrentPage === totalPages}
              className="w-full rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}