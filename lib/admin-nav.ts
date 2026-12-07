export interface AdminNavItem {
  label: string;
  href: string;
  group: "Workspace" | "Content" | "Audience" | "System";
}

export const adminNavItems: AdminNavItem[] = [
  { label: "Overview", href: "/admin", group: "Workspace" },
  { label: "Review Desk", href: "/admin/review", group: "Workspace" },
  { label: "Analytics", href: "/admin/analytics", group: "Workspace" },
  { label: "Articles", href: "/admin/articles", group: "Content" },
  { label: "Agent Studio", href: "/admin/agent", group: "Workspace" },
  { label: "Categories", href: "/admin/categories", group: "Content" },
  { label: "Cyber Labs", href: "/admin/labs", group: "Content" },
  { label: "Tutorials", href: "/admin/tutorials", group: "Content" },
  { label: "Subscribers", href: "/admin/subscribers", group: "Audience" },
  { label: "Email Preview", href: "/admin/email-preview", group: "Audience" },
  { label: "Messages", href: "/admin/messages", group: "Audience" },
  { label: "Settings", href: "/admin/settings", group: "System" },
];

export const adminNavGroups = ["Workspace", "Content", "Audience", "System"] as const;

export function isAdminNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
