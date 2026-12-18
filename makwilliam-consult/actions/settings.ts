"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateSettings(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // 1. Handle the Founder Image Upload
  const founderImageFile = formData.get("founder_image") as File;
  let founderImageUrl = null;

  if (founderImageFile && founderImageFile.size > 0) {
    const fileExt = founderImageFile.name.split('.').pop();
    const fileName = `founder-${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('makwilliam-assets')
      .upload(fileName, founderImageFile);

    if (uploadError) throw new Error("Image upload failed: " + uploadError.message);

    const { data } = supabase.storage.from('makwilliam-assets').getPublicUrl(fileName);
    founderImageUrl = data.publicUrl;
  }

  // 2. Extract standard text fields
  const updates = Array.from(formData.entries())
    .filter(([key]) => key !== "founder_image") // Remove the file object
    .map(([key, value]) => ({
      key,
      value: value as string,
      updated_at: new Date().toISOString(),
    }));

  // 3. Handle Checkboxes (If unchecked, they don't appear in FormData)
  // We manually add them as 'false' if they are missing.
  const checkboxKeys = ["founder_section_enabled"];
  checkboxKeys.forEach(key => {
    if (!formData.has(key)) {
      updates.push({ key, value: "false", updated_at: new Date().toISOString() });
    } else {
       // If it exists, replace the "on" with "true"
       const index = updates.findIndex(u => u.key === key);
       if (index !== -1) updates[index].value = "true";
    }
  });

  // 4. Add new image URL to updates if uploaded
  if (founderImageUrl) {
    updates.push({
      key: "founder_image_url",
      value: founderImageUrl,
      updated_at: new Date().toISOString(),
    });
  }

  // 5. Upsert into the database
  const { error } = await supabase
    .from("website_settings")
    .upsert(updates, { onConflict: "key" });

  if (error) throw new Error(error.message);

  revalidatePath("/", "layout"); 
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
}