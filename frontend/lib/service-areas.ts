/**
 * Service-area pages: one landing page per community the clinic invites
 * patients from. Copy is invitation-framed and uses only facts the site
 * already publishes (services, address, hours, insurance) — no invented
 * distances, drive times, or claims about existing patients.
 */

export interface ServiceAreaFaq {
  question: string
  answer: string
}

export interface ServiceArea {
  slug: string
  city: string
  /** Page <h1>. */
  headline: string
  /** Opening paragraphs, distinct per city. */
  intro: string[]
  /** Service slugs highlighted for this community, with a local angle line. */
  highlights: { slug: string; angle: string }[]
  faqs: ServiceAreaFaq[]
}

export const SERVICE_AREAS: ServiceArea[] = [
  {
    slug: "round-rock",
    city: "Round Rock",
    headline: "Physical Therapy in Round Rock, TX",
    intro: [
      "Peak Kinetics Physical Therapy is located right here in Round Rock, at 2261 Gattis Rd, Suite 125 — and our mobile service also brings physical therapy to homes across Round Rock. If pain, dizziness, or a recent injury is limiting what you can do, choose the clinic or your own living room; either way you get a thorough evaluation and a plan built around your goals.",
      "Care is led by Dr. Kayode Ojetola, PT, DPT, with specialty focus in orthopedics, vestibular rehabilitation, and sports rehabilitation. Your first visit starts with an evaluation — not a one-size-fits-all protocol — so treatment matches your condition, your history, and the activities you want to get back to.",
    ],
    highlights: [
      { slug: "orthopedic-therapy", angle: "Joint, ligament, and post-surgical rehabilitation for Round Rock patients recovering from surgery or injury." },
      { slug: "vestibular-therapy", angle: "Dizziness, vertigo (including BPPV), and balance rehabilitation — a specialty service many Round Rock clinics do not offer." },
      { slug: "sports-rehabilitation", angle: "Return-to-sport programs and ACL recovery for Round Rock athletes at every level." },
    ],
    faqs: [
      {
        question: "Where is Peak Kinetics located in Round Rock?",
        answer:
          "Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664. Use the Get Directions link on this page for turn-by-turn directions, or call us and we will walk you through finding the suite.",
      },
      {
        question: "What are your hours in Round Rock?",
        answer:
          "We are open Monday through Friday, 9:00 AM to 6:00 PM. Saturday visits are by appointment, and we are closed on Sundays.",
      },
      {
        question: "How do I book a first appointment?",
        answer:
          "Book online with the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback and we will phone you at a time that suits you.",
      },
    ],
  },
  {
    slug: "georgetown",
    city: "Georgetown",
    headline: "Physical Therapy in Georgetown, TX",
    intro: [
      "Georgetown patients can be seen two ways: at our Round Rock clinic, 2261 Gattis Rd, Suite 125, or at home through our mobile physical therapy service. Whether you are recovering from surgery, managing ongoing pain, or dealing with dizziness and balance problems, you will find specialty physical therapy with a personal, evaluation-first approach.",
      "Georgetown patients often come to us for vestibular rehabilitation — care for vertigo, BPPV, and balance disorders — alongside orthopedic and geriatric physical therapy focused on mobility, strength, and fall prevention. Every plan starts with a thorough evaluation led by Dr. Kayode Ojetola, PT, DPT.",
    ],
    highlights: [
      { slug: "vestibular-therapy", angle: "BPPV treatment, gaze-stabilization, and balance training for Georgetown patients with dizziness or vertigo." },
      { slug: "geriatric-care", angle: "Mobility, balance, and fall-prevention programs designed for older adults, including post-fracture recovery." },
      { slug: "orthopedic-therapy", angle: "Rehabilitation after joint replacement, rotator cuff repair, and other orthopedic procedures." },
    ],
    faqs: [
      {
        question: "Do you accept patients from Georgetown?",
        answer:
          "Yes — Georgetown patients can visit our Round Rock clinic at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, or book a home visit through our mobile service. Call 737-368-2653 or book online to schedule your evaluation.",
      },
      {
        question: "Can you help with vertigo or dizziness?",
        answer:
          "Yes. Vestibular therapy is one of our specialties, covering BPPV, vestibular neuritis, post-concussion dizziness, and balance or gait instability. A vestibular evaluation helps determine whether it is right for your symptoms.",
      },
      {
        question: "Do Saturday appointments exist for patients traveling from Georgetown?",
        answer:
          "Saturday visits are available by appointment. Call us at 737-368-2653 and we will let you know the next Saturday opening.",
      },
    ],
  },
  {
    slug: "pflugerville",
    city: "Pflugerville",
    headline: "Physical Therapy in Pflugerville, TX",
    intro: [
      "Pflugerville patients can visit Peak Kinetics Physical Therapy at our Round Rock clinic, 2261 Gattis Rd, Suite 125, or be seen at home through our mobile physical therapy service. From sports injuries and post-surgical rehab to chronic pain and movement screening, our team builds your recovery plan around the activities you want to return to.",
      "Athletes and active adults from Pflugerville can also use our movement screening and wellness services to identify movement dysfunction before it becomes an injury, while patients with neck, back, or joint pain get evidence-based care led by Dr. Kayode Ojetola, PT, DPT.",
    ],
    highlights: [
      { slug: "sports-rehabilitation", angle: "Return-to-sport testing and training for Pflugerville athletes recovering from ACL, shoulder, and other sports injuries." },
      { slug: "movement-screening", angle: "A comprehensive functional movement assessment to find dysfunction before it turns into injury." },
      { slug: "pain-management", angle: "Evidence-based care for chronic pain, headaches, neck and lumbar pain, and tendinopathy." },
    ],
    faqs: [
      {
        question: "I am in Pflugerville — how do I start care at Peak Kinetics?",
        answer:
          "Book online, call 737-368-2653, send us a WhatsApp message, or request a callback from this page, and tell us whether you prefer a home visit or an appointment at our Round Rock clinic. Home visits run across the greater Round Rock and Austin area — share your address and we will confirm coverage at your address. Your first visit is a comprehensive evaluation either way.",
      },
      {
        question: "How should I prepare for my first visit?",
        answer:
          "Wear athletic wear or loose clothing that allows access to the area being treated, and see our Prep Guide page for a walkthrough of your first visit. If you are unsure about anything, call us at 737-368-2653.",
      },
      {
        question: "Do you offer cash-pay options?",
        answer:
          "Yes. Alongside the insurance plans listed on our site, we offer flexible cash-pay pricing and payment plans. Call us to verify your benefits or discuss cash-pay rates before your visit.",
      },
    ],
  },
  {
    slug: "cedar-park",
    city: "Cedar Park",
    headline: "Physical Therapy in Cedar Park, TX",
    intro: [
      "Cedar Park patients can visit Peak Kinetics Physical Therapy at our Round Rock clinic, 2261 Gattis Rd, Suite 125, or be seen at home through our mobile physical therapy service. If back or knee pain, a sports injury, or dizziness is keeping you from the activities you enjoy, our evaluation-first approach will identify what is driving your symptoms and build a plan around your goals.",
      "Care is led by Dr. Kayode Ojetola, PT, DPT, with specialty focus in orthopedics, vestibular rehabilitation, and sports rehabilitation. From post-surgical recovery to balance and vertigo treatment, your program is progressed around your findings — not a generic protocol.",
    ],
    highlights: [
      { slug: "orthopedic-therapy", angle: "Rehabilitation for joint, ligament, and post-surgical recovery, including back and knee conditions." },
      { slug: "vestibular-therapy", angle: "Dizziness, vertigo (including BPPV), and balance rehabilitation for Cedar Park patients." },
      { slug: "sports-rehabilitation", angle: "Return-to-sport programs and injury recovery for Cedar Park athletes and active adults." },
    ],
    faqs: [
      {
        question: "I am in Cedar Park — where is the clinic and how do I book?",
        answer:
          "Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, and our mobile service offers home visits across the greater Round Rock and Austin area — contact us and we will confirm coverage at your address. Book online from this page, call 737-368-2653, message us on WhatsApp, or request a callback and tell us which setting you prefer.",
      },
      {
        question: "What are your hours?",
        answer:
          "We are open Monday through Friday, 9:00 AM to 6:00 PM. Saturday visits are by appointment, and we are closed on Sundays.",
      },
      {
        question: "What should I bring to my first visit?",
        answer:
          "Bring your insurance card and photo ID, any surgical instructions or imaging reports you have, and wear clothing that allows access to the area being treated. Our Prep Guide page walks through the first visit in detail.",
      },
    ],
  },
  {
    slug: "austin",
    city: "Austin",
    headline: "Physical Therapy in Austin, TX",
    intro: [
      "Austin patients can visit Peak Kinetics Physical Therapy at our Round Rock clinic, 2261 Gattis Rd, Suite 125, or be seen at home through our mobile physical therapy service. If you are looking for specialty care in orthopedics, vestibular rehabilitation, or sports rehabilitation, we would be glad to evaluate your condition and map out a plan with you.",
      "Our approach is personal: a thorough first evaluation with Dr. Kayode Ojetola, PT, DPT, clear explanations of what we find, and treatment progressed around your goals — whether that is returning to sport, steadying your balance, or getting through the workday without pain.",
    ],
    highlights: [
      { slug: "orthopedic-therapy", angle: "Targeted rehabilitation for joint, ligament, and post-surgical recovery, from rotator cuff to ACL to hip replacement." },
      { slug: "wellness-program", angle: "Preventive care, biomechanics screening, and movement education for active Austin adults who want to stay injury-free." },
      { slug: "vestibular-therapy", angle: "Specialized rehabilitation for dizziness, vertigo (including BPPV), and balance disorders." },
    ],
    faqs: [
      {
        question: "Where would Austin patients be seen?",
        answer:
          "Austin patients can be seen at our clinic at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664 (Monday through Friday, 9:00 AM to 6:00 PM, Saturday by appointment), or at home through our mobile physical therapy service. Call 737-368-2653 and we will confirm what fits your situation.",
      },
      {
        question: "Which insurance plans do you accept?",
        answer:
          "Our published list includes Blue Cross Blue Shield, Aetna, Cigna, UnitedHealthcare, Medicare, Medicaid, Anthem, Tricare, Workers' Compensation, and WellCare. Coverage varies by plan, so call 737-368-2653 and we will verify your benefits.",
      },
      {
        question: "What happens at the first evaluation?",
        answer:
          "Your therapist reviews your history, examines how you move, and explains the findings in plain language. You leave with a clear plan — what we will work on, how often, and what to do at home between visits.",
      },
    ],
  },
]

export function getServiceArea(slug: string): ServiceArea | undefined {
  return SERVICE_AREAS.find((area) => area.slug === slug)
}
