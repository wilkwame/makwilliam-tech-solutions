import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Edit, Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function AdminPortfolioPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your showcased projects.</p>
        </div>
        
        <Link 
          href="/admin/portfolio/new" 
          className={cn(
            buttonVariants({ variant: "primary", size: "lg" }),
            "w-full sm:w-auto h-11 px-6 rounded-full flex flex-row items-center justify-center gap-2 whitespace-nowrap"
          )}
        >
          <Plus size={18} /> Add Project
        </Link>
      </div>

      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Project Title</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {projects?.map((project) => (
                <tr key={project.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium flex items-center gap-2">
                       <Layers size={16} className="text-muted-foreground" />
                       {project.title}
                    </div>
                  </td>
                  <td className="px-6 py-4">{project.category}</td>
                  <td className="px-6 py-4">
                    <span className={`pill ${project.is_published ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 'bg-surface-muted text-muted-foreground'}`}>
                      {project.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link 
                      href={`/admin/portfolio/${project.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "h-9 px-4 rounded-full text-muted-foreground hover:text-foreground flex flex-row items-center justify-center gap-2 ml-auto w-fit"
                      )}
                    >
                      <Edit size={14} /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {projects?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    No projects found. Click "Add Project" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}