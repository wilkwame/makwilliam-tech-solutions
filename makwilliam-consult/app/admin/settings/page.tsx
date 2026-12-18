import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateSettings } from "@/actions/settings";

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data: settingsData } = await supabase.from("website_settings").select("*");
  
  const settings = settingsData?.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>) || {};

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Website Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage global contact information, founder details, and website content.</p>
      </div>

      <form action={updateSettings} className="space-y-8">
        
        {/* Founder Info */}
        <div className="card-brand bg-white relative overflow-hidden">
          {/* Optional visual highlight */}
          <div className="absolute top-0 left-0 w-1 h-full bg-brand-lime" />
          
          <div className="flex items-center justify-between mb-6 border-b border-border pb-3">
            <h2 className="text-lg font-semibold">Founder Information</h2>
            
            {/* Toggle Switch */}
            <div className="flex items-center gap-3 bg-surface-muted px-4 py-2 rounded-full border border-border">
              <label htmlFor="founder_section_enabled" className="text-sm font-medium cursor-pointer">
                Show on Homepage
              </label>
              <input 
                type="checkbox" 
                id="founder_section_enabled"
                name="founder_section_enabled" 
                defaultChecked={settings.founder_section_enabled === "true"} 
                className="h-5 w-5 rounded border-gray-300 text-brand-ink focus:ring-brand-ink cursor-pointer accent-brand-lime" 
              />
            </div>
          </div>

          <div className="space-y-6">
            {/* Founder Image Upload */}
            <div className="space-y-2">
              <Label>Founder Photo</Label>
              {settings.founder_image_url && (
                <div className="relative w-32 h-32 mb-2">
                  <img 
                    src={settings.founder_image_url} 
                    alt="Founder" 
                    className="w-full h-full object-cover rounded-2xl border border-border shadow-sm" 
                  />
                </div>
              )}
              <Input type="file" name="founder_image" accept="image/*" className="cursor-pointer bg-white" />
              <p className="text-xs text-muted-foreground">Upload a professional square photo. Uploading a new photo will replace the old one.</p>
            </div>

            <div className="space-y-2">
              <Label>Founder Name</Label>
              <Input name="founder_name" defaultValue={settings.founder_name || ""} placeholder="e.g., Mawuko" />
            </div>
            <div className="space-y-2">
              <Label>Founder Bio</Label>
              <Textarea name="founder_bio" defaultValue={settings.founder_bio || ""} className="min-h-[120px]" placeholder="Write a short bio..." />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="card-brand bg-white">
          <h2 className="text-lg font-semibold mb-4 border-b border-border pb-3">Contact Information</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Public Email</Label>
              <Input name="contact_email" defaultValue={settings.contact_email || ""} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input name="contact_phone" defaultValue={settings.contact_phone || ""} />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp Number</Label>
              <Input name="whatsapp_number" defaultValue={settings.whatsapp_number || ""} />
            </div>
            <div className="space-y-2">
              <Label>Office Location</Label>
              <Input name="office_location" defaultValue={settings.office_location || ""} />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" className="px-8 rounded-full">
            Save All Settings
          </Button>
        </div>
      </form>
    </div>
  );
}