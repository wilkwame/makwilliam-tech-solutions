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

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const title = formData.get("title") as string;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = formData.get("image") as File;
  
  let image_url = null;
  if (file && file.size > 0) {
    image_url = await uploadImage(supabase, file);
  }
  
  const { error } = await supabase.from("portfolio_projects").insert({
    title, slug, image_url,
    category: formData.get("category"),
    short_desc: formData.get("short_desc"),
    challenge: formData.get("challenge"),
    solution: formData.get("solution"),
    external_link: formData.get("external_link"),
    is_published: formData.get("is_published") === "on",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/portfolio");
  revalidatePath("/portfolio");
  redirect("/admin/portfolio");
}

export async function updateProject(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = formData.get("image") as File;
  
  let image_url = formData.get("existing_image") as string;
  if (file && file.size > 0) {
    image_url = await uploadImage(supabase, file);
  }
  
  const { error } = await supabase.from("portfolio_projects").update({
    title, slug, image_url,
    category: formData.get("category"),
    short_desc: formData.get("short_desc"),
    challenge: formData.get("challenge"),
    solution: formData.get("solution"),
    external_link: formData.get("external_link"),
    is_published: formData.get("is_published") === "on",
  }).eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/portfolio");
  revalidatePath("/portfolio");
  redirect("/admin/portfolio");
}

export async function deleteProject(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string;
  const { error } = await supabase.from("portfolio_projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/portfolio");
  revalidatePath("/portfolio");
  redirect("/admin/portfolio");
}