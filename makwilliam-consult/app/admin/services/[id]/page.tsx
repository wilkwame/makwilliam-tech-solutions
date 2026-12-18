import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateService, deleteService } from "@/actions/services";

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: service } = await supabase.from("services").select("*").eq("id", id).single();
  if (!service) notFound();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/services" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Edit Service</h1>
          </div>
        </div>

        <form action={deleteService}>
          <input type="hidden" name="id" value={service.id} />
          <Button type="submit" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 h-10 px-4">
            <Trash2 size={16} className="mr-2" /> Delete
          </Button>
        </form>
      </div>

      <div className="card-brand bg-white">
        <form action={updateService} className="space-y-6">
          <input type="hidden" name="id" value={service.id} />
          <input type="hidden" name="existing_image" value={service.image_url || ""} />
          
          <div className="space-y-2">
            <Label>Cover Image</Label>
            {service.image_url && (
              <img src={service.image_url} alt="Current" className="h-32 w-auto object-cover rounded-xl mb-2 border border-border shadow-sm" />
            )}
            <Input type="file" name="image" accept="image/*" className="cursor-pointer bg-white" />
          </div>

          <div className="space-y-2">
            <Label>Service Name *</Label>
            <Input name="name" defaultValue={service.name} required />
          </div>

          <div className="space-y-2">
            <Label>Short Description *</Label>
            <Input name="short_desc" defaultValue={service.short_desc} required />
          </div>

          <div className="space-y-2">
            <Label>Full Description</Label>
            <Textarea name="description" defaultValue={service.description || ""} className="min-h-[120px]" />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Pricing Type</Label>
              <select name="price_type" defaultValue={service.price_type} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="Quote">Quotation</option>
                <option value="Fixed">Fixed Price</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Price Amount</Label>
              <Input type="number" name="price_amount" defaultValue={service.price_amount || ""} />
            </div>
            <div className="space-y-2">
              <Label>Discount (%)</Label>
              <Input type="number" name="discount_percentage" defaultValue={service.discount_percentage || 0} min="0" max="100" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration (Minutes)</Label>
              <Input type="number" name="duration_minutes" defaultValue={service.duration_minutes} required />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <input type="checkbox" name="is_active" defaultChecked={service.is_active} className="h-4 w-4 rounded border-gray-300 text-brand-ink" />
                <span className="text-sm">Active</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button asChild variant="outline" type="button">
              <Link href="/admin/services">Cancel</Link>
            </Button>
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}