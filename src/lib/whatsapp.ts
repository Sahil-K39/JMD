import { formatMoney } from "@/lib/format";

export const WHATSAPP_NUMBER = "919929404045";

export interface WhatsAppOrderCustomer {
  name: string;
  phone: string;
  address?: string;
  notes?: string;
}

export function getWhatsAppOrderUrl(
  items: Array<{ name: string; quantity: number; price_cents: number }>,
  orderType: "delivery" | "pickup",
  customer?: WhatsAppOrderCustomer
): string {
  const lines: string[] = [];
  lines.push(`*🍽️ New Order Request — JMD Café*`);
  lines.push(`*Type:* ${orderType === "delivery" ? "🛵 Delivery" : "🛍️ Pickup"}`);
  lines.push(``);
  lines.push(`*Order Items:*`);
  
  let subtotal = 0;
  items.forEach((it) => {
    const itemTotal = it.price_cents * it.quantity;
    subtotal += itemTotal;
    lines.push(`• ${it.quantity}× ${it.name} (${formatMoney(itemTotal)})`);
  });

  lines.push(``);
  lines.push(`*Total Amount:* ${formatMoney(subtotal)}`);

  if (customer && (customer.name || customer.phone)) {
    lines.push(``);
    lines.push(`*Customer Details:*`);
    if (customer.name) lines.push(`Name: ${customer.name}`);
    if (customer.phone) lines.push(`Phone: ${customer.phone}`);
    if (orderType === "delivery" && customer.address) {
      lines.push(`Address: ${customer.address}`);
    }
    if (customer.notes) {
      lines.push(`Note: ${customer.notes}`);
    }
  }

  lines.push(``);
  lines.push(`Please confirm my order.`);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export function getWhatsAppDirectChatUrl(customMessage = "Hi JMD Café! I would like to place an order."): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(customMessage)}`;
}

export function getWhatsAppExistingOrderUrl(
  orderNumber: string,
  customerName: string,
  totalMoney: string
): string {
  const lines = [
    `*Hi JMD Café!*`,
    `I placed an online order and want to follow up/confirm via WhatsApp.`,
    `*Order Number:* ${orderNumber}`,
    `*Customer Name:* ${customerName}`,
    `*Total:* ${totalMoney}`,
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function getWhatsAppCustomerUpdateUrl(customerPhone: string, messageBody: string): string {
  if (!customerPhone) return "";
  let cleanPhone = customerPhone.replace(/\D/g, "");
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageBody)}`;
}

