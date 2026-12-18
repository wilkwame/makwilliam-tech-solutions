"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function savePricingTemplate(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("pricing_templates").insert({
    name: formData.get("name"),
    base_cost: Number(formData.get("base_cost")),
    hours: Number(formData.get("hours")),
    hourly_rate: Number(formData.get("hourly_rate")),
    overhead_percentage: Number(formData.get("overhead_percentage")),
    margin_percentage: Number(formData.get("margin_percentage")),
    suggested_price: Number(formData.get("suggested_price")),
    domain_fee: Number(formData.get("domain_fee")),
    hosting_fee: Number(formData.get("hosting_fee")),
    maintenance_percentage: Number(formData.get("maintenance_percentage")),
    currency: formData.get("currency"), // NEW
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
}

export async function deletePricingTemplate(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  await supabase.from("pricing_templates").delete().eq("id", id);
  revalidatePath("/admin/pricing");
}