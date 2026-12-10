import { prisma } from "../../../lib/prisma";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../../lib/auth";

export const dynamic = "force-dynamic";

function formatCategory(category: string) {
  return category
    .replace("ONEPIECE", "One Piece")
    .replace("POKEMON", "Pokemon")
    .replace("YUGIOH", "Yu-Gi-Oh")
    .replace("SPORTS", "Sports Cards")
    .replace("MAGIC", "Magic")
    .replace("LORCANA", "Lorcana")
    .replace("MISC", "Miscellaneous");
}

export default async function AdminReportsPage() {

  const session = await getServerSession(authOptions);
  const role = String((session?.user as any)?.role || "");

  if (role !== "ADMIN" && role !== "STAFF") {
    redirect("/admin");
  }

  const orders = await prisma.order.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: true,
      items: {
        include: {
          product: {
            include: {
              sellerProfile: true,
              shipperProfile: true,
            },
          },
        },
      },
    },
  });

  const products = await prisma.product.findMany({
    include: {
      sellerProfile: true,
      shipperProfile: true,
    },
  });

  const paidOrders = orders.filter(
    (order) =>
      order.status === "PAID" ||
      order.status === "SHIPPED" ||
      order.status === "DELIVERED"
  );

  const pendingOrders = orders.filter((order) => order.status === "PENDING");

  const paidRevenue = paidOrders.reduce((sum, order) => {
    return sum + Number(order.total);
  }, 0);

  const paidSubtotal = paidOrders.reduce((sum, order) => {
    return sum + Number(order.subtotal);
  }, 0);

  const paidShipping = paidOrders.reduce((sum, order) => {
    return sum + Number(order.shippingTotal);
  }, 0);

  const paidTax = paidOrders.reduce((sum, order) => {
    return sum + Number(order.taxTotal);
  }, 0);

  const activeProducts = products.filter((product) => product.isActive);
  const hiddenProducts = products.filter((product) => !product.isActive);
  const outOfStockProducts = products.filter((product) => product.quantity <= 0);
  const lowStockProducts = products.filter(
    (product) => product.quantity > 0 && product.quantity <= 2
  );

  const categorySales = new Map<
    string,
    {
      category: string;
      quantitySold: number;
      revenue: number;
    }
  >();

  const productSales = new Map<
    string,
    {
      productId: string;
      name: string;
      category: string;
      quantitySold: number;
      revenue: number;
    }
  >();

  const sellerSales = new Map<
    string,
    {
      sellerName: string;
      sellerType: string;
      quantitySold: number;
      revenue: number;
    }
  >();

  const shipperFulfillment = new Map<
    string,
    {
      shipperName: string;
      quantitySold: number;
      revenueHandled: number;
      trackedItems: number;
      untrackedItems: number;
    }
  >();

  for (const order of paidOrders) {
    for (const item of order.items) {
      const category = formatCategory(item.product.category);
      const itemRevenue = Number(item.priceAtSale) * item.quantity;

      const existingCategory = categorySales.get(category);

      if (existingCategory) {
        existingCategory.quantitySold += item.quantity;
        existingCategory.revenue += itemRevenue;
      } else {
        categorySales.set(category, {
          category,
          quantitySold: item.quantity,
          revenue: itemRevenue,
        });
      }

      const existingProduct = productSales.get(item.product.id);

      if (existingProduct) {
        existingProduct.quantitySold += item.quantity;
        existingProduct.revenue += itemRevenue;
      } else {
        productSales.set(item.product.id, {
          productId: item.product.id,
          name: item.product.name,
          category,
          quantitySold: item.quantity,
          revenue: itemRevenue,
        });
      }

      const sellerName = item.product.sellerProfile?.name || "Unassigned";
      const sellerType = item.product.sellerProfile?.type || "";

      const existingSeller = sellerSales.get(sellerName);

      if (existingSeller) {
        existingSeller.quantitySold += item.quantity;
        existingSeller.revenue += itemRevenue;
      } else {
        sellerSales.set(sellerName, {
          sellerName,
          sellerType,
          quantitySold: item.quantity,
          revenue: itemRevenue,
        });
      }

      const shipperName = item.product.shipperProfile?.name || "Unassigned";
      const existingShipper = shipperFulfillment.get(shipperName);
      const hasTracking = Boolean(item.trackingNumber);

      if (existingShipper) {
        existingShipper.quantitySold += item.quantity;
        existingShipper.revenueHandled += itemRevenue;

        if (hasTracking) {
          existingShipper.trackedItems += item.quantity;
        } else {
          existingShipper.untrackedItems += item.quantity;
        }
      } else {
        shipperFulfillment.set(shipperName, {
          shipperName,
          quantitySold: item.quantity,
          revenueHandled: itemRevenue,
          trackedItems: hasTracking ? item.quantity : 0,
          untrackedItems: hasTracking ? 0 : item.quantity,
        });
      }
    }
  }

  const categorySalesRows = Array.from(categorySales.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const topProductsByQuantity = Array.from(productSales.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 5);

  const topProductsByRevenue = Array.from(productSales.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const sellerSalesRows = Array.from(sellerSales.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const shipperFulfillmentRows = Array.from(shipperFulfillment.values()).sort(
    (a, b) => b.quantitySold - a.quantitySold
  );

  return (
    <div className="mx-auto max-w-7xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Reports</h1>

        <p className="mt-2 text-slate-400">
          Review sales, inventory, fulfillment, and seller performance for Mags & Slabs.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/api/reports/orders">
            Download Orders CSV
          </a>

          <a href="/api/reports/inventory">
            Download Inventory CSV
          </a>

          <a href="/api/reports/product-sales">
            Download Product Sales CSV
          </a>
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Paid Revenue</p>
          <p className="mt-2 text-3xl font-bold text-green-400">
            ${paidRevenue.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Product Subtotal</p>
          <p className="mt-2 text-3xl font-bold text-white">
            ${paidSubtotal.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Shipping Collected</p>
          <p className="mt-2 text-3xl font-bold text-blue-300">
            ${paidShipping.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Tax Collected</p>
          <p className="mt-2 text-3xl font-bold text-yellow-300">
            ${paidTax.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Orders</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {orders.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Paid/Fulfillment Orders</p>
          <p className="mt-2 text-3xl font-bold text-green-300">
            {paidOrders.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Pending Orders</p>
          <p className="mt-2 text-3xl font-bold text-yellow-300">
            {pendingOrders.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Active Products</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {activeProducts.length}
          </p>
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Hidden Products</p>
          <p className="mt-2 text-3xl font-bold text-slate-300">
            {hiddenProducts.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Out of Stock</p>
          <p className="mt-2 text-3xl font-bold text-red-300">
            {outOfStockProducts.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Low Stock</p>
          <p className="mt-2 text-3xl font-bold text-yellow-300">
            {lowStockProducts.length}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Categories Sold</p>
          <p className="mt-2 text-3xl font-bold text-red-300">
            {categorySalesRows.length}
          </p>
        </div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Sales by Seller</h2>

          {sellerSalesRows.length === 0 ? (
            <p className="text-slate-400">No paid seller sales yet.</p>
          ) : (
            <div className="space-y-3">
              {sellerSalesRows.map((seller) => (
                <div
                  key={seller.sellerName}
                  className="flex justify-between rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="font-bold">{seller.sellerName}</p>
                    <p className="text-sm text-slate-500">
                      {seller.sellerType || "No type"} | Qty sold: {seller.quantitySold}
                    </p>
                  </div>

                  <p className="font-bold text-green-400">
                    ${seller.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Fulfillment by Shipper</h2>

          {shipperFulfillmentRows.length === 0 ? (
            <p className="text-slate-400">No fulfillment activity yet.</p>
          ) : (
            <div className="space-y-3">
              {shipperFulfillmentRows.map((shipper) => (
                <div
                  key={shipper.shipperName}
                  className="rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-bold">{shipper.shipperName}</p>
                      <p className="text-sm text-slate-500">
                        Items sold: {shipper.quantitySold}
                      </p>
                    </div>

                    <p className="font-bold text-blue-300">
                      ${shipper.revenueHandled.toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    <p className="rounded bg-slate-900 p-2 text-green-300">
                      Tracked items: {shipper.trackedItems}
                    </p>

                    <p className="rounded bg-slate-900 p-2 text-yellow-300">
                      Items needing tracking: {shipper.untrackedItems}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Sales by Category</h2>

          {categorySalesRows.length === 0 ? (
            <p className="text-slate-400">No paid sales yet.</p>
          ) : (
            <div className="space-y-3">
              {categorySalesRows.map((category) => (
                <div
                  key={category.category}
                  className="flex justify-between rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="font-bold">{category.category}</p>
                    <p className="text-sm text-slate-500">
                      Quantity sold: {category.quantitySold}
                    </p>
                  </div>

                  <p className="font-bold text-green-400">
                    ${category.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Top Products by Revenue</h2>

          {topProductsByRevenue.length === 0 ? (
            <p className="text-slate-400">No paid product sales yet.</p>
          ) : (
            <div className="space-y-3">
              {topProductsByRevenue.map((product) => (
                <div
                  key={product.productId}
                  className="flex justify-between rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="font-bold">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {product.category} | Qty sold: {product.quantitySold}
                    </p>
                  </div>

                  <p className="font-bold text-green-400">
                    ${product.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Top Products by Quantity</h2>

          {topProductsByQuantity.length === 0 ? (
            <p className="text-slate-400">No paid product sales yet.</p>
          ) : (
            <div className="space-y-3">
              {topProductsByQuantity.map((product) => (
                <div
                  key={product.productId}
                  className="flex justify-between rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="font-bold">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {product.category}
                    </p>
                  </div>

                  <p className="font-bold text-yellow-300">
                    Qty: {product.quantitySold}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Low Stock Products</h2>

          {lowStockProducts.length === 0 ? (
            <p className="text-slate-400">No low stock products.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex justify-between rounded border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="font-bold">{product.name}</p>
                    <p className="text-sm text-slate-500">{product.slug}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Seller: {product.sellerProfile?.name || "Unassigned"} | Shipper: {product.shipperProfile?.name || "Unassigned"}
                    </p>
                  </div>

                  <p className="font-bold text-yellow-300">
                    Qty: {product.quantity}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-2 text-2xl font-bold">Future Report Ideas</h2>
        <ul className="list-inside list-disc space-y-1 text-slate-400">
          <li>Monthly revenue totals</li>
          <li>Average order value</li>
          <li>Inventory sold-through reports</li>
          <li>Customer purchase history exports</li>
          <li>Seller payout and profit breakdown reports</li>
          <li>Shipper workload and pending tracking reports</li>
        </ul>
      </div>
    </div>
  );
}