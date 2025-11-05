import { v4 as uuid } from 'uuid';

export interface BotMessage {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  text: string;
  timestamp: number;
}

export interface Ticket {
  id: string;
  userId: string;
  username: string;
  messages: BotMessage[];
  status: 'open' | 'in_progress' | 'resolved';
  priority?: 'low' | 'medium' | 'high';
  createdAt: number;
}

interface BotResponse {
  reply: string;
  shouldCreateTicket?: boolean;
  nextStep?: string;
}

/**
 * 🤖 Comprehensive Bot Logic for KRUX Finance
 * Handles loan applications, documents, status checks, and agent escalation
 */
export function getBotReply(userText: string, conversationState?: string): BotResponse {
  const text = userText.toLowerCase().trim();

  // Handle application status check
  if (conversationState === 'waiting_for_app_id') {
    if (/^\d+$/.test(text)) {
      // Check if application ID exists (demo: 12345 is valid)
      if (text === '12345') {
        return {
          reply: '✅ Application Status: **Under Review**\n\nYour application #12345 is currently being reviewed by our team.\nExpected completion: 3-5 business days.\n\nIs there anything else I can help you with?',
        };
      } else {
        return {
          reply: '❌ Application ID not found. Please verify your Application ID and try again.\n\nFor demo purposes, try using Application ID: 12345',
        };
      }
    } else {
      return {
        reply: 'Please provide a valid Application ID (numbers only).',
        nextStep: 'waiting_for_app_id',
      };
    }
  }

  // Loan Application Flow
  if (text.includes('apply') || text.includes('application') || text.includes('loan application')) {
    return {
      reply: 'Great! I can help you with loan applications. We offer:\n\n1️⃣ **Personal Loan** - Up to ₹5L\n2️⃣ **Business Loan** - Up to ₹50L\n3️⃣ **MSME Loan** - Up to ₹1Cr\n\nWhich type are you interested in? (Reply with 1, 2, or 3)',
      nextStep: 'loan_type_selection',
    };
  }

  // Loan Type Selection
  if (conversationState === 'loan_type_selection') {
    if (text.includes('1') || text.includes('personal')) {
      return {
        reply: '💰 **Personal Loan Details:**\n\n• Maximum Amount: ₹5,00,000\n• Interest Rate: 12-18% p.a.\n• Tenure: 1-5 years\n• Processing Fee: 2% of loan amount\n\n**Required Documents:**\n• ID Proof (Aadhaar/PAN)\n• Address Proof\n• Income Proof (Salary slips/Bank statements)\n\nWould you like to:\n• Apply now\n• Know more about documents\n• Check eligibility',
      nextStep: 'personal_loan',
      };
    } else if (text.includes('2') || text.includes('business')) {
      return {
        reply: '🏢 **Business Loan Details:**\n\n• Maximum Amount: ₹50,00,000\n• Interest Rate: 10-15% p.a.\n• Tenure: 1-7 years\n• Processing Fee: 1.5% of loan amount\n\n**Required Documents:**\n• Business Registration Certificate\n• GST Certificate\n• Bank Statements (6 months)\n• IT Returns (2 years)\n• Business Plan\n\nWould you like to:\n• Apply now\n• Know more about documents\n• Check eligibility',
        nextStep: 'business_loan',
      };
    } else if (text.includes('3') || text.includes('msme')) {
      return {
        reply: '🏭 **MSME Loan Details:**\n\n• Maximum Amount: ₹1,00,00,000\n• Interest Rate: 8-12% p.a.\n• Tenure: 1-10 years\n• Processing Fee: 1% of loan amount\n• Government Subsidy Available\n\n**Required Documents:**\n• MSME Registration Certificate\n• Business Registration\n• GST Certificate\n• Bank Statements (12 months)\n• IT Returns (3 years)\n• Business Plan & Projections\n\nWould you like to:\n• Apply now\n• Know more about documents\n• Check eligibility',
        nextStep: 'msme_loan',
      };
    }
  }

  // Document Requirements Flow
  if (text.includes('document') || text.includes('docs') || text.includes('required') || text.includes('documentation')) {
    return {
      reply: '📄 **Document Requirements by Loan Type:**\n\n**Personal Loan:**\n• ID Proof (Aadhaar/PAN)\n• Address Proof (Utility bill/Rental agreement)\n• Income Proof (Last 3 months salary slips)\n• Bank Statements (6 months)\n\n**Business Loan:**\n• Business Registration Certificate\n• GST Certificate\n• Bank Statements (6 months)\n• IT Returns (2 years)\n• Business Plan\n• Ownership Documents\n\n**MSME Loan:**\n• MSME Registration Certificate\n• Business Registration\n• GST Certificate\n• Bank Statements (12 months)\n• IT Returns (3 years)\n• Business Plan & Projections\n\nWhich loan type documents do you need details for?',
      nextStep: 'document_details',
    };
  }

  // Application Status Flow
  if (text.includes('status') || text.includes('check status') || text.includes('application status')) {
    return {
      reply: '📊 To check your application status, please provide your **Application ID**.\n\nYou can find your Application ID in the confirmation email/SMS sent after submission.\n\nPlease enter your Application ID:',
      nextStep: 'waiting_for_app_id',
    };
  }

  // Agent Escalation Flow
  if (text.includes('agent') || text.includes('human') || text.includes('representative') || text.includes('support') || text.includes('talk to agent')) {
    return {
      reply: '👨‍💼 I\'ll connect you with a support agent right away!\n\nCreating your support ticket...\n\n✅ **Ticket Created Successfully**\nAn agent will join this conversation shortly. Please wait while we connect you.',
      shouldCreateTicket: true,
    };
  }

  // Help/General queries
  if (text.includes('help') || text.includes('hi') || text.includes('hello') || text.includes('start')) {
    return {
      reply: '👋 Hi! I\'m Krux AI Assistant. How can I help you today?\n\nI can assist you with:\n• 📝 Loan Applications (Personal, Business, MSME)\n• 📄 Document Requirements\n• 📊 Application Status Check\n• 👨‍💼 Connecting with Support Agent\n\nWhat would you like to know?',
    };
  }

  // Eligibility queries
  if (text.includes('eligibility') || text.includes('eligible') || text.includes('qualify')) {
    return {
      reply: '✅ **Eligibility Criteria:**\n\n**Personal Loan:**\n• Minimum Age: 21 years\n• Maximum Age: 65 years\n• Minimum Income: ₹15,000/month\n• Credit Score: 650+\n\n**Business Loan:**\n• Business Age: 1+ years\n• Annual Turnover: ₹10L+\n• Credit Score: 650+\n\n**MSME Loan:**\n• MSME Registered Business\n• Business Age: 1+ years\n• Annual Turnover: ₹5L+\n• Credit Score: 600+\n\nWould you like to check your eligibility or apply for a loan?',
    };
  }

  // Default fallback
  return {
    reply: 'I\'m sorry, I didn\'t understand that. I can help you with:\n\n• Loan Applications - Say "apply" or "loan application"\n• Document Requirements - Say "documents" or "docs"\n• Application Status - Say "status" or "check status"\n• Talk to Agent - Say "agent" or "human support"\n\nWhat would you like to know?',
  };
}

/**
 * Create a support ticket when customer requests agent
 */
export function createSupportTicket(userId: string, username: string, messages: BotMessage[]): Ticket {
  // Generate unique ticket ID
  const id = 'TCKT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  return {
    id,
    userId,
    username,
    messages: [...messages],
    status: 'open',
    priority: 'medium',
    createdAt: Date.now(),
  };
}
