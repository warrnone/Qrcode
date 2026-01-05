export default function Loading() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
      <div className="cube-loader">
        <div className="cube-top"></div>
        <div className="cube-wrapper">
          <span className="cube-span"></span>
          <span className="cube-span"></span>
          <span className="cube-span"></span>
          <span className="cube-span"></span>
        </div>
      </div>
    </div>
  );
}
