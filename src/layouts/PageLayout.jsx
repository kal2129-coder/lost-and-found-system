function PageLayout({ children, className = "" }) {
  return (
    <main className={`page-layout ${className}`}>
      {children}
    </main>
  );
}

export default PageLayout;
