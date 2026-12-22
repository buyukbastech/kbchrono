/** Shown the moment a button is tapped, until the next page is ready. */
export default function Loading() {
  return (
    <div className="kb flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9C3B8] border-t-[#0B0B0C]" />
    </div>
  );
}
