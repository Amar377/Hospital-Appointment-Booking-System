/** Card UI for a patient review snippet. */

// Render a single review item inside a styled card.
const ReviewCard = ({ review }) => {
  // Return the review layout.
  return (
    // Outer container (glass card styling).
    <div className="glass-card flex flex-col gap-2 p-4 shadow-soft">
      {/* Header row containing the patient name and optional badge. */}
      <div className="flex items-center justify-between">
        {/* Patient display name. */}
        <p className="text-sm font-semibold text-slate-800">{review.patient}</p>
        {/* Show a verified badge when the review is verified. */}
        {review.verified && (
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
            {/* Badge label text. */}
            Verified Patient
          </span>
        )}
      </div>
      {/* Review body text. */}
      <p className="text-sm text-slate-600">{review.comment}</p>
    </div>
  );
};

// Export for use in hospital details pages.
export default ReviewCard;
