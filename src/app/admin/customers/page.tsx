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
    <div>
      <p className="eyebrow">People</p>
      <h1 className="mt-1.5 font-serif text-4xl text-ink">Customers</h1>
      <div className="mt-6 overflow-auto rounded-xl border border-line bg-paper">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-sand text-[11px] uppercase tracking-[0.14em] text-stone">
            <tr>
              <th className="px-4 py-3.5 font-medium">Name</th>
              <th className="px-4 py-3.5 font-medium">Email</th>
              <th className="px-4 py-3.5 font-medium">Points</th>
              <th className="px-4 py-3.5 font-medium">Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t border-line transition hover:bg-ivory">
                <td className="px-4 py-3.5 font-medium text-ink">{customer.name}</td>
                <td className="px-4 py-3.5 text-stone">{customer.email}</td>
                <td className="px-4 py-3.5">
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-sage">
                    {customer.points} pts
                  </span>
                </td>
                <td className="px-4 py-3.5 text-ink">{customer._count.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
