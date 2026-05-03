function Sidebar({ items, activeItem, onSelect }) {
  return (
    <aside className="sidebar">
      <h2 className="sidebar-brand">Training Report</h2>
      <ul className="sidebar-menu">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              className={activeItem === item ? "active" : ""}
              onClick={() => onSelect(item)}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default Sidebar;
