export function Footer() {
  return (
    <footer className="border-t mt-16">
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-gradient-primary" />
          <span className="font-semibold text-foreground">Shoply</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
        <p>Clean shopping, modern experience.</p>
      </div>
    </footer>
  );
}
