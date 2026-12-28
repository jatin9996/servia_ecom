export type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: string,
    handler: (response: { error?: { description?: string } }) => void,
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function formatRazorpayContact(contact?: string) {
  const digits = (contact ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return contact ?? "";
}

export async function loadRazorpayCheckout() {
  if (typeof window === "undefined") {
    throw new Error("Razorpay checkout can only open in the browser.");
  }
  if (window.Razorpay) return;

  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CHECKOUT_SRC}"]`,
    );
    const script = existing ?? document.createElement("script");

    const finish = () => {
      if (window.Razorpay) resolve();
      else reject(new Error("Razorpay checkout failed to load."));
    };
    const fail = () => reject(new Error("Razorpay checkout failed to load."));

    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", fail, { once: true });

    if (!existing) {
      script.src = CHECKOUT_SRC;
      script.async = true;
      document.body.appendChild(script);
    } else if (window.Razorpay) {
      resolve();
    }
  });
}

export async function openRazorpayCheckout(input: {
  key: string;
  amount: number;
  currency: string;
  orderId: string;
  orderNumber: string;
  name?: string;
  email?: string;
  contact?: string;
}): Promise<RazorpaySuccess | null> {
  await loadRazorpayCheckout();
  if (!window.Razorpay) {
    throw new Error("Razorpay checkout failed to load.");
  }

  return new Promise((resolve, reject) => {
    let failedMessage = "";
    const checkout = new window.Razorpay!({
      key: input.key,
      amount: input.amount,
      currency: input.currency,
      name: "Seravia",
      description: `Order ${input.orderNumber}`,
      order_id: input.orderId,
      prefill: {
        name: input.name ?? "",
        email: input.email ?? "",
        contact: formatRazorpayContact(input.contact),
      },
      notes: { orderNumber: input.orderNumber },
      theme: { color: "#111111" },
      handler: (payload: RazorpaySuccess) => resolve(payload),
      modal: {
        ondismiss: () => {
          if (failedMessage) {
            reject(new Error(failedMessage));
            return;
          }
          resolve(null);
        },
      },
    });
    checkout.on("payment.failed", (response) => {
      failedMessage =
        response.error?.description ||
        "Payment failed. You can try again from this order.";
    });
    checkout.open();
  });
}
