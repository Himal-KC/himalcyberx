import type { Metadata } from "next";
import { AdminHero } from "@/components/admin/ui/AdminUi";
import { SettingsForm } from "@/components/admin/settings/SettingsForm";
import { getAdminSiteSettings } from "@/lib/settings/site-settings";

export const metadata: Metadata = {
  title: "Settings | HCX Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getAdminSiteSettings();

  return (
    <div>
      <AdminHero
        eyebrow="Configuration"
        title="Settings"
        accent="control room."
        description="Site name, contact details, social links and other global settings."
      />

      <SettingsForm settings={settings} />
    </div>
  );
}
