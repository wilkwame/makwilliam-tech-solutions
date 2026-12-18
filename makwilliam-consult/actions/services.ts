"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function uploadImage(supabase: any, file: File) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `${fileName}`;
  const { error } = await supabase.storage.from('makwilliam-assets').upload(filePath, file);
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from('makwilliam-assets').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createService(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = formData.get("image") as File;
  
  let image_url = null;
  if (file && file.size > 0) {
    image_url = await uploadImage(supabase, file);
  }
  
  const { error } = await supabase.from("services").insert({
    name, slug, image_url,
    short_desc: formData.get("short_desc"),
    description: formData.get("description"),
    price_type: formData.get("price_type"),
    price_amount: formData.get("price_amount") ? Number(formData.get("price_amount")) : null,
    discount_percentage: formData.get("discount_percentage") ? Number(formData.get("discount_percentage")) : 0,
    duration_minutes: Number(formData.get("duration_minutes")),
    is_active: formData.get("is_active") === "on",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/services");
  revalidatePath("/services");
  redirect("/admin/services");
}

export async function updateService(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = formData.get("image") as File;
  
  let image_url = formData.get("existing_image") as string;
  if (file && file.size > 0) {
    image_url = await uploadImage(supabase, file);
  }
  
  const { error } = await supabase.from("services").update({
    name, slug, image_url,
    short_desc: formData.get("short_desc"),
    description: formData.get("description"),
    price_type: formData.get("price_type"),
    price_amount: formData.get("price_amount") ? Number(formData.get("price_amount")) : null,
    discount_percentage: formData.get("discount_percentage") ? Number(formData.get("discount_percentage")) : 0,
    duration_minutes: Number(formData.get("duration_minutes")),
    is_active: formData.get("is_active") === "on",
  }).eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath(`/services/${slug}`);
  redirect("/admin/services");
}

export async function deleteService(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/services");
  revalidatePath("/services");
  redirect("/admin/services");
}