/** Shown while the content is being fetched for the first time: the hero's outline. */
export default function Skeleton() {
  return (
    <main className="skeleton" aria-busy="true">
      <span className="sr-only">Loading… / جارٍ التحميل…</span>
      <div className="wrap">
        <i className="line big" />
        <i className="line big short" />
        <i className="line" />
        <i className="line short" />
      </div>
    </main>
  );
}
