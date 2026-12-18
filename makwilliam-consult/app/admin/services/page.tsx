import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Edit, Briefcase } from "lucide-react";
import { buttonVariants } from "@/components/ui/button"; // Import this directly
import { cn } from "@/lib/utils";

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Services</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage the services offered on your website.</p>
        </div>
        
        {/* Using buttonVariants directly on the Link prevents stacking */}
        <Link 
          href="/admin/services/new" 
          className={cn(
            buttonVariants({ variant: "primary", size: "lg" }),
            "w-full sm:w-auto h-11 px-6 rounded-full flex flex-row items-center justify-center gap-2 whitespace-nowrap"
          )}
        >
          <Plus size={18} /> Add Service
        </Link>
      </div>

      <div className="card-brand bg-white p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Service Name</th>
                <th className="px-6 py-4 font-medium">Pricing</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services?.map((service) => (
                <tr key={service.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium flex items-center gap-2">
                       <Briefcase size={16} className="text-muted-foreground" />
                       {service.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 max-w-md truncate">{service.short_desc}</div>
                  </td>
                  <td className="px-6 py-4 capitalize whitespace-nowrap">
                    {service.price_type === 'Fixed' && service.price_amount 
                      ? `$${service.price_amount}` 
                      : 'Quotation'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`pill ${service.is_active ? 'bg-brand-lime-soft/50 border-brand-lime text-brand-ink' : 'bg-surface-muted text-muted-foreground'}`}>
                      {service.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link 
                      href={`/admin/services/${service.id}`}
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
              {services?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    No services found. Click "Add Service" to create one.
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