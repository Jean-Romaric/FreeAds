export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header>Mon en-têtê</header>
      <main>{children}</main>
      <footer>Mon pied de page</footer>
    </div>
  )
}