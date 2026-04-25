/** Lightweight keyword-based symptom guidance chat endpoint. */

const responses = [
  {
    keywords: ['fever', 'temperature'],
    reply:
      'For general fever care: rest, drink fluids, and monitor temperature. Seek urgent care if fever is very high, persistent, or you have severe symptoms. This is general guidance, not a diagnosis.',
  },
  {
    keywords: ['cold', 'cough', 'sneeze', 'congestion'],
    reply:
      'For common cold symptoms: rest, hydrate, and consider warm fluids. If symptoms worsen, breathing becomes difficult, or you have a high fever, consult a clinician. This is general guidance, not a diagnosis.',
  },
  {
    keywords: ['headache', 'migraine'],
    reply:
      'For mild headache relief: rest in a quiet room, hydrate, and avoid bright screens. Seek medical help if it is sudden/severe, with weakness, confusion, or vision changes. This is general guidance, not a diagnosis.',
  },
];

export async function chat(req, res) {
  const message = (req.body?.message ?? '').toString().trim().toLowerCase();
  if (!message) return res.status(400).json({ message: 'message is required' });

  const hit = responses.find((r) => r.keywords.some((k) => message.includes(k)));
  return res.json({
    reply:
      hit?.reply ??
      'I can share general self-care guidance for common symptoms (fever, cold, headache). If symptoms are severe or worsening, please consult a licensed clinician.',
  });
}
