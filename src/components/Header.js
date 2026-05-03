function Header({ title, subtitle }) {
  return (
    <header className="top-header">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );
}

export default Header;
