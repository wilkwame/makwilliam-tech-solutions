import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateProject, deleteProject } from "@/actions/portfolio";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase.from("portfolio_projects").select("*").eq("id", id).single();
  if (!project) notFound();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/portfolio" className="p-2 rounded-full hover:bg-surface-muted transition-colors border border-transparent hover:border-border">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Edit Project</h1>
          </div>
        </div>

        <form action={deleteProject}>
          <input type="hidden" name="id" value={project.id} />
          <Button type="submit" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 h-10 px-4">
            <Trash2 size={16} className="mr-2" /> Delete
          </Button>
        </form>
      </div>

      <div className="card-brand bg-white">
        <form action={updateProject} className="space-y-6">
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="existing_image" value={project.image_url || ""} />
          
          <div className="space-y-2">
            <Label>Project Image</Label>
            {project.image_url && (
              <img src={project.image_url} alt="Current" className="h-32 w-48 object-cover rounded-xl mb-2 border border-border" />
            )}
            <Input type="file" name="image" accept="image/*" className="cursor-pointer" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Project Title *</Label>
              <Input name="title" defaultValue={project.title} required />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Input name="category" defaultValue={project.category} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Short Description *</Label>
            <Input name="short_desc" defaultValue={project.short_desc} required />
          </div>

          <div className="space-y-2">
            <Label>The Challenge</Label>
            <Textarea name="challenge" defaultValue={project.challenge || ""} className="min-h-[80px]" />
          </div>

          <div className="space-y-2">
            <Label>The Solution</Label>
            <Textarea name="solution" defaultValue={project.solution || ""} className="min-h-[80px]" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>External Link</Label>
              <Input name="external_link" type="url" defaultValue={project.external_link || ""} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <input type="checkbox" name="is_published" defaultChecked={project.is_published} className="h-4 w-4 rounded border-gray-300 text-brand-ink" />
                <span className="text-sm">Published</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button asChild variant="outline" type="button">
              <Link href="/admin/portfolio">Cancel</Link>
            </Button>
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}