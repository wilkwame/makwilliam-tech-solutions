"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createProject } from "@/actions/portfolio";

export default function NewProjectPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/portfolio" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Add New Project</h1>
          <p className="text-sm text-muted-foreground">Create a new portfolio showcase.</p>
        </div>
      </div>

      <div className="card-brand bg-white">
        <form action={createProject} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Project Title *</Label>
              <Input name="title" placeholder="e.g., Enterprise ERP Setup" required />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Input name="category" placeholder="e.g., Web Development" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Short Description *</Label>
            <Input name="short_desc" placeholder="A brief summary for the portfolio card." required />
          </div>

          <div className="space-y-2">
            <Label>The Challenge</Label>
            <Textarea name="challenge" placeholder="What problem was the client facing?" className="min-h-[80px]" />
          </div>

          <div className="space-y-2">
            <Label>The Solution</Label>
            <Textarea name="solution" placeholder="How did you solve it?" className="min-h-[80px]" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>External Link (Optional)</Label>
              <Input name="external_link" type="url" placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <input type="checkbox" name="is_published" defaultChecked className="h-4 w-4 rounded border-gray-300 text-brand-ink focus:ring-brand-ink" />
                <span className="text-sm">Published (Visible on website)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button asChild variant="outline" type="button">
              <Link href="/admin/portfolio">Cancel</Link>
            </Button>
            <Button type="submit" variant="primary">Save Project</Button>
          </div>
        </form>
      </div>
    </div>
  );
}