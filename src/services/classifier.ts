// Define our keyword dictionaries
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  LOCKER_ACCESS_ISSUE: ['jammed', 'stuck', 'biometric', 'fingerprint', 'pin', 'not opening', 'locked', 'key', 'access'],
  BOOKING_ALLOTMENT: ['book', 'allotment', 'transfer', 'cancel', 'new', 'availability', 'size', 'upgrade'],
  BILLING_PAYMENT: ['invoice', 'receipt', 'charge', 'refund', 'subscription', 'rent', 'payment', 'due', 'fee', 'deducted'],
  COMPLAINT_DAMAGE: ['stolen', 'missing', 'broken', 'damaged', 'theft', 'forced', 'vandalized', 'police', 'safe'],
  ACCOUNT_KYC: ['kyc', 'document', 'aadhar', 'pan', 'verification', 'profile', 'update', 'address'],
  GENERAL_QUERY: ['hours', 'timings', 'rules', 'faq', 'sunday', 'holiday', 'open', 'close']
};

const URGENCY_KEYWORDS = ['urgent', 'emergency', 'now', 'immediately', 'asap', 'police', 'stolen'];

// Define the return type for our service
export interface ClassificationResult {
  category: string;
  priority: string;
  suggested_auto_reply: string;
}

export const classifyEmail = (title: string, body: string): ClassificationResult => {
  // Combine title and body, and convert to lowercase for easier matching
  const textToAnalyze = `${title} ${body}`.toLowerCase();

  // 1. Calculate category scores
  let maxScore = 0;
  let matchedCategory = 'OTHER'; // Fallback category

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (textToAnalyze.includes(keyword)) {
        score++;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      matchedCategory = category;
    }
  }

  // 2. Determine Priority
  let priority = 'LOW';
  
  // Base priorities by category
  if (['BILLING_PAYMENT', 'BOOKING_ALLOTMENT', 'ACCOUNT_KYC'].includes(matchedCategory)) {
    priority = 'MEDIUM';
  } else if (matchedCategory === 'LOCKER_ACCESS_ISSUE') {
    priority = 'HIGH';
  } else if (matchedCategory === 'COMPLAINT_DAMAGE') {
    priority = 'CRITICAL';
  }

  // Priority Bumping: If it contains urgency words, bump it up
  const hasUrgency = URGENCY_KEYWORDS.some(word => textToAnalyze.includes(word));
  if (hasUrgency && priority !== 'CRITICAL') {
    priority = priority === 'LOW' ? 'MEDIUM' : 'HIGH';
  }

  // 3. Generate Auto-Reply
  let suggested_auto_reply = "We have received your query and will get back to you shortly.";
  
  switch (matchedCategory) {
    case 'LOCKER_ACCESS_ISSUE':
      suggested_auto_reply = "We see you are having trouble accessing your locker. A technician has been notified to check the biometric/pin panel.";
      break;
    case 'BILLING_PAYMENT':
      suggested_auto_reply = "We have received your billing inquiry. Our finance team will review your account statement and reply within 24 hours.";
      break;
    case 'COMPLAINT_DAMAGE':
      suggested_auto_reply = "SECURITY ALERT: We take your locker's integrity seriously. The facility manager has been paged and will contact you immediately.";
      break;
  }

  return {
    category: matchedCategory,
    priority,
    suggested_auto_reply
  };
};