export function AdminLoginPanel() {
  return (
    <div
      className="relative hidden min-h-screen overflow-hidden md:block"
      style={{
        backgroundImage: "url('/admin-bg.png')",
        backgroundSize: "200% auto",
        backgroundPosition: "left center",
        backgroundRepeat: "no-repeat",
      }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[#0B0A16]/30" />
    </div>
  );
}
