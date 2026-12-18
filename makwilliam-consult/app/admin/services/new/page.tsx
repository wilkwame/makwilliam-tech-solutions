"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createService } from "@/actions/services";

export default function NewServicePage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/services" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Add New Service</h1>
          <p className="text-sm text-muted-foreground">Create a new service offering.</p>
        </div>
      </div>

      <div className="card-brand bg-white">
        <form action={createService} className="space-y-6">
          <div className="space-y-2">
            <Label>Service Cover Image</Label>
            <Input type="file" name="image" accept="image/*" className="cursor-pointer bg-white" />
          </div>

          <div className="space-y-2">
            <Label>Service Name *</Label>
            <Input name="name" placeholder="e.g., Cloud Hosting" required />
          </div>

          <div className="space-y-2">
            <Label>Short Description *</Label>
            <Input name="short_desc" placeholder="A brief one-liner for the service card." required />
          </div>

          <div className="space-y-2">
            <Label>Full Description</Label>
            <Textarea name="description" placeholder="Detailed explanation..." className="min-h-[120px]" />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Pricing Type</Label>
              <select name="price_type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="Quote">Quotation</option>
                <option value="Fixed">Fixed Price</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Price Amount</Label>
              <Input type="number" name="price_amount" placeholder="e.g., 500" />
            </div>
            <div className="space-y-2">
              <Label>Discount (%)</Label>
              <Input type="number" name="discount_percentage" placeholder="e.g., 15" defaultValue={0} min="0" max="100" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration (Minutes)</Label>
              <Input type="number" name="duration_minutes" defaultValue={30} required />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 rounded border-gray-300 text-brand-ink" />
                <span className="text-sm">Active</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button asChild variant="outline" type="button">
              <Link href="/admin/services">Cancel</Link>
            </Button>
            <Button type="submit" variant="primary">Save Service</Button>
          </div>
        </form>
      </div>
    </div>
  );
}