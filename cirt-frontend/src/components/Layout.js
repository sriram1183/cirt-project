function Layout({ children }) {
  return (
    <div className="page">
      <div className="card">
        {children}
      </div>
    </div>
  );
}

export default Layout;
