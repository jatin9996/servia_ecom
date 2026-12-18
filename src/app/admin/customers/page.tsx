import { store } from "@/lib/store";

export default async function CustomersPage() {
  const customers = store.users
    .filter((user) => user.role === "CUSTOMER")
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((customer) => ({
      ...customer,
      _count: {
        orders: store.orders.filter((order) => order.userId === customer.id).length,
      },
    }));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">CRM</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Customers</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {customers.length} registered customer accounts
        </p>
      </div>
      <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3.5 font-medium">Name</th>
              <th className="px-4 py-3.5 font-medium">Email</th>
              <th className="px-4 py-3.5 font-medium">Points</th>
              <th className="px-4 py-3.5 font-medium">Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="border-t border-outline-variant transition-colors duration-state-change hover:bg-surface-low"
              >
                <td className="px-4 py-3.5 font-title text-title-md text-on-surface">
                  {customer.name}
                </td>
                <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant">
                  {customer.email}
                </td>
                <td className="px-4 py-3.5">
                  <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-primary">
                    {customer.points} pts
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums text-on-surface">
                  {customer._count.orders}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
