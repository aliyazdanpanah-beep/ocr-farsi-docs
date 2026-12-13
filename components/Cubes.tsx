function Cube({ className }: { className: string }) {
  return (
    <div className={`cube-wrap ${className}`}>
      <div className="cube">
        <i className="f1" />
        <i className="f2" />
        <i className="f3" />
        <i className="f4" />
        <i className="f5" />
        <i className="f6" />
      </div>
    </div>
  );
}

export function Cubes() {
  return (
    <div className="cubes" aria-hidden>
      <Cube className="k1" />
      <Cube className="k2" />
      <Cube className="k3" />
    </div>
  );
}
